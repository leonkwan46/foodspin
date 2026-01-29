import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import type { GooglePlacesResponse, GooglePlace } from '@/types/google-places-api';

// Request validation schema
const querySchema = z.object({
  lat: z.string().transform(Number),
  lng: z.string().transform(Number),
  radius: z.string().optional().default('5000').transform(Number),
  minRating: z.string().optional().default('3.5').transform(Number),
});

// In-memory cache instance (shared per region)
interface CacheEntry {
  data: unknown[];
  timestamp: number;
}

const restaurantCache = new Map<string, CacheEntry>();
const CACHE_TTL = 20 * 60 * 1000; // 20 minutes

// Simple in-memory rate limiting
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 100; // 100 requests per hour

function checkRateLimit(ip: string): { success: boolean; remaining?: number; reset?: number } {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    // Reset or create new record
    rateLimitMap.set(ip, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW,
    });
    return { success: true, remaining: RATE_LIMIT_MAX - 1 };
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return { success: false, reset: record.resetTime };
  }

  record.count++;
  return { success: true, remaining: RATE_LIMIT_MAX - record.count };
}

export async function GET(request: NextRequest) {
  try {
    // 1. Rate limiting check
    const ip = request.headers.get('x-forwarded-for') ||
               request.headers.get('x-real-ip') ||
               'unknown';

    const rateLimitResult = checkRateLimit(ip);
    if (!rateLimitResult.success) {
      const retryAfter = Math.ceil((rateLimitResult.reset! - Date.now()) / 1000);
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.', retryAfter },
        {
          status: 429,
          headers: {
            'Retry-After': retryAfter.toString(),
          }
        }
      );
    }

    // 2. Validate query parameters
    const { searchParams } = new URL(request.url);
    const params = querySchema.parse({
      lat: searchParams.get('lat'),
      lng: searchParams.get('lng'),
      radius: searchParams.get('radius') || '5000',
      minRating: searchParams.get('minRating') || '3.5',
    });

    // 3. Generate cache key (rounded to 3 decimals for ~111m precision)
    const cacheKey = `restaurants:${params.lat.toFixed(3)}:${params.lng.toFixed(3)}:${params.radius}:${params.minRating}`;

    // 4. Check cache
    const cached = restaurantCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log('[CACHE HIT]', cacheKey);
      return NextResponse.json(cached.data, {
        headers: {
          'X-Cache': 'HIT',
          'X-RateLimit-Remaining': rateLimitResult.remaining?.toString() || '0',
          'Cache-Control': 'public, s-maxage=1200', // 20 min CDN cache
        }
      });
    }

    // 5. Check if API key is configured
    if (!process.env.GOOGLE_PLACES_API_KEY) {
      console.error('[API ERROR] GOOGLE_PLACES_API_KEY not configured');
      return NextResponse.json(
        { error: 'Service temporarily unavailable. Please try again later.' },
        { status: 503 }
      );
    }

    // 6. Fetch from Google Places API
    console.log('[CACHE MISS] Fetching from Google Places API', cacheKey);
    const restaurants = await fetchGooglePlaces(params);

    // 7. Store in cache
    restaurantCache.set(cacheKey, {
      data: restaurants,
      timestamp: Date.now()
    });

    // 8. Simple LRU: Evict oldest entries if cache is too large
    if (restaurantCache.size > 1000) {
      const oldestKey = Array.from(restaurantCache.keys())[0];
      restaurantCache.delete(oldestKey);
    }

    return NextResponse.json(restaurants, {
      headers: {
        'X-Cache': 'MISS',
        'X-RateLimit-Remaining': rateLimitResult.remaining?.toString() || '0',
        'Cache-Control': 'public, s-maxage=1200',
      }
    });

  } catch (error: unknown) {
    console.error('[API ERROR]', error);

    // Handle validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid parameters', details: error.issues },
        { status: 400 }
      );
    }

    // Handle Google API errors
    if (error && typeof error === 'object' && 'statusCode' in error) {
      return NextResponse.json(
        { error: (error as { message?: string }).message || 'Failed to fetch restaurants' },
        { status: (error as { statusCode: number }).statusCode }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch restaurants' },
      { status: 500 }
    );
  }
}

// Google Places API integration
async function fetchGooglePlaces(params: {
  lat: number;
  lng: number;
  radius: number;
  minRating: number;
}): Promise<unknown[]> {
  const url = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json');
  url.searchParams.append('location', `${params.lat},${params.lng}`);
  url.searchParams.append('radius', params.radius.toString());
  url.searchParams.append('type', 'restaurant');
  url.searchParams.append('key', process.env.GOOGLE_PLACES_API_KEY!);

  const response = await fetch(url.toString());

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new Error(`Google Places API error: ${response.statusText}`) as Error & {
      statusCode: number;
      details: unknown;
    };
    error.statusCode = response.status;
    error.details = errorData;
    throw error;
  }

  const data = (await response.json()) as GooglePlacesResponse;

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    let errorMessage = `Google Places API error: ${data.status}`;

    // Provide helpful messages for common errors
    switch (data.status) {
      case 'REQUEST_DENIED':
        errorMessage = 'Google Places API access denied. Please check: (1) Places API is enabled in Google Cloud Console, (2) Billing is enabled, (3) API key is valid and has correct restrictions.';
        break;
      case 'INVALID_REQUEST':
        errorMessage = 'Invalid request to Google Places API. Check that location parameters are valid.';
        break;
      case 'OVER_QUERY_LIMIT':
        errorMessage = 'Google Places API quota exceeded. You may have hit the free tier limit or rate limits.';
        break;
      case 'UNKNOWN_ERROR':
        errorMessage = 'Google Places API temporary error. Please try again in a moment.';
        break;
    }

    const error = new Error(errorMessage) as Error & {
      statusCode: number;
      details: GooglePlacesResponse;
    };
    error.statusCode = data.status === 'REQUEST_DENIED' ? 403 : 500;
    error.details = data;
    throw error;
  }

  if (data.status === 'ZERO_RESULTS' || !data.results || data.results.length === 0) {
    return [];
  }

  // Transform and filter by rating, excluding hotels/lodging
  let restaurants = data.results
    .filter((place) => {
      // Filter out hotels by name (most reliable method)
      const hotelKeywords = /\b(hotel|motel)\b/i;
      const isHotel = hotelKeywords.test(place.name);

      return !isHotel && place.rating && place.rating >= params.minRating;
    })
    .map(transformGooglePlace)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 12); // Max 12 restaurants

  // Fallback: if <6 restaurants, try with lower rating and wider radius
  if (restaurants.length < 6) {
    console.log('[FALLBACK] Less than 6 restaurants, lowering rating threshold to 3.0');
    restaurants = data.results
      .filter((place) => {
        const hotelKeywords = /\b(hotel|motel)\b/i;
        const isHotel = hotelKeywords.test(place.name);
        return !isHotel && place.rating && place.rating >= 3.0;
      })
      .map(transformGooglePlace)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 12);
  }

  return restaurants;
}

function transformGooglePlace(place: GooglePlace) {
  // Get emoji based on cuisine types
  const emoji = getCuisineEmoji(place.types || []);

  return {
    id: place.place_id,
    name: place.name,
    rating: place.rating || 0,
    userRatingsTotal: place.user_ratings_total,
    priceLevel: place.price_level,
    cuisineTypes: extractCuisineTypes(place.types || []),
    address: place.vicinity || place.formatted_address,
    location: {
      lat: place.geometry.location.lat,
      lng: place.geometry.location.lng,
    },
    photo: place.photos?.[0]
      ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${place.photos[0].photo_reference}&key=${process.env.GOOGLE_PLACES_API_KEY}`
      : undefined,
    isOpenNow: place.opening_hours?.open_now,
    emoji,
  };
}

// Extract cuisine types from Google place types
function extractCuisineTypes(types: string[]): string[] {
  const cuisineMap: Record<string, string> = {
    'chinese_restaurant': 'Chinese',
    'italian_restaurant': 'Italian',
    'japanese_restaurant': 'Japanese',
    'mexican_restaurant': 'Mexican',
    'indian_restaurant': 'Indian',
    'thai_restaurant': 'Thai',
    'french_restaurant': 'French',
    'american_restaurant': 'American',
    'korean_restaurant': 'Korean',
    'vietnamese_restaurant': 'Vietnamese',
    'spanish_restaurant': 'Spanish',
    'greek_restaurant': 'Greek',
    'mediterranean_restaurant': 'Mediterranean',
    'middle_eastern_restaurant': 'Middle Eastern',
    'seafood_restaurant': 'Seafood',
    'steakhouse': 'Steakhouse',
    'barbecue_restaurant': 'BBQ',
    'pizza_restaurant': 'Pizza',
    'sushi_restaurant': 'Sushi',
    'vegetarian_restaurant': 'Vegetarian',
    'vegan_restaurant': 'Vegan',
    'cafe': 'Cafe',
    'bakery': 'Bakery',
    'fast_food_restaurant': 'Fast Food',
  };

  const cuisines: string[] = [];
  for (const type of types) {
    if (cuisineMap[type]) {
      cuisines.push(cuisineMap[type]);
    }
  }

  return cuisines.length > 0 ? cuisines : ['Restaurant'];
}

// Get emoji based on cuisine types
function getCuisineEmoji(types: string[]): string {
  const emojiMap: Record<string, string> = {
    'chinese_restaurant': '🥡',
    'italian_restaurant': '🍝',
    'japanese_restaurant': '🍱',
    'mexican_restaurant': '🌮',
    'indian_restaurant': '🍛',
    'thai_restaurant': '🍜',
    'french_restaurant': '🥐',
    'american_restaurant': '🍔',
    'korean_restaurant': '🍲',
    'vietnamese_restaurant': '🍜',
    'spanish_restaurant': '🥘',
    'greek_restaurant': '🥙',
    'mediterranean_restaurant': '🥗',
    'middle_eastern_restaurant': '🥙',
    'seafood_restaurant': '🦞',
    'steakhouse': '🥩',
    'barbecue_restaurant': '🍖',
    'pizza_restaurant': '🍕',
    'sushi_restaurant': '🍣',
    'vegetarian_restaurant': '🥗',
    'vegan_restaurant': '🥗',
    'cafe': '☕',
    'bakery': '🥖',
    'fast_food_restaurant': '🍔',
  };

  for (const type of types) {
    if (emojiMap[type]) {
      return emojiMap[type];
    }
  }

  return '🍽️'; // Default restaurant emoji
}

// Test utilities - only used in test environment
// DO NOT use these in production code
export const __testOnly__ = {
  clearCache: () => restaurantCache.clear(),
  clearRateLimits: () => rateLimitMap.clear(),
  getCacheSize: () => restaurantCache.size,
  getRateLimitSize: () => rateLimitMap.size,
};
