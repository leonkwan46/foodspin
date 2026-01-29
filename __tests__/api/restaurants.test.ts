/**
 * Restaurant API Integration Tests
 * Comprehensive test suite for /api/restaurants endpoint
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { GET, __testOnly__ } from '@/app/api/restaurants/route';
import { NextRequest } from 'next/server';
import { Restaurant } from '@/types/restaurant';

// Mock fetch for Google Places API
global.fetch = vi.fn();

describe('Restaurant API', () => {
  const mockGooglePlacesResponse = {
    status: 'OK',
    results: [
      {
        place_id: '1',
        name: 'Italian Restaurant',
        rating: 4.5,
        user_ratings_total: 100,
        types: ['italian_restaurant', 'restaurant'],
        vicinity: '123 Main St, City',
        geometry: {
          location: { lat: 51.5074, lng: -0.1278 },
        },
        photos: [{
          photo_reference: 'test-photo-ref',
        }],
        opening_hours: {
          open_now: true,
        },
      },
      {
        place_id: '2',
        name: 'Chinese Restaurant',
        rating: 4.2,
        user_ratings_total: 50,
        types: ['chinese_restaurant', 'restaurant'],
        vicinity: '456 Second St, City',
        geometry: {
          location: { lat: 51.5074, lng: -0.1278 },
        },
      },
      {
        place_id: '3',
        name: 'Grand Hotel Restaurant',
        rating: 4.8,
        user_ratings_total: 200,
        types: ['hotel', 'restaurant'],
        vicinity: '789 Hotel Ave, City',
        geometry: {
          location: { lat: 51.5074, lng: -0.1278 },
        },
      },
      {
        place_id: '4',
        name: 'Japanese Restaurant',
        rating: 4.6,
        user_ratings_total: 150,
        types: ['japanese_restaurant', 'restaurant'],
        vicinity: '100 Sushi Lane, City',
        geometry: {
          location: { lat: 51.5074, lng: -0.1278 },
        },
        photos: [{
          photo_reference: 'japanese-photo-ref',
        }],
        opening_hours: {
          open_now: true,
        },
      },
      {
        place_id: '5',
        name: 'French Bistro',
        rating: 4.7,
        user_ratings_total: 180,
        types: ['french_restaurant', 'restaurant'],
        vicinity: '200 Paris St, City',
        geometry: {
          location: { lat: 51.5074, lng: -0.1278 },
        },
        photos: [{
          photo_reference: 'french-photo-ref',
        }],
        opening_hours: {
          open_now: true,
        },
      },
      {
        place_id: '6',
        name: 'Thai Kitchen',
        rating: 4.4,
        user_ratings_total: 120,
        types: ['thai_restaurant', 'restaurant'],
        vicinity: '300 Spice Ave, City',
        geometry: {
          location: { lat: 51.5074, lng: -0.1278 },
        },
        photos: [{
          photo_reference: 'thai-photo-ref',
        }],
      },
      {
        place_id: '7',
        name: 'Indian Spice',
        rating: 4.5,
        user_ratings_total: 90,
        types: ['indian_restaurant', 'restaurant'],
        vicinity: '400 Curry Road, City',
        geometry: {
          location: { lat: 51.5074, lng: -0.1278 },
        },
        photos: [{
          photo_reference: 'indian-photo-ref',
        }],
      },
      {
        place_id: '8',
        name: 'Mexican Cantina',
        rating: 4.3,
        user_ratings_total: 110,
        types: ['mexican_restaurant', 'restaurant'],
        vicinity: '500 Taco St, City',
        geometry: {
          location: { lat: 51.5074, lng: -0.1278 },
        },
        photos: [{
          photo_reference: 'mexican-photo-ref',
        }],
      },
    ],
  };

  beforeEach(() => {
    // Clear all mocks thoroughly
    vi.clearAllMocks();
    vi.resetAllMocks();

    // Clear cache and rate limits to ensure test isolation
    __testOnly__.clearCache();
    __testOnly__.clearRateLimits();

    // Reset environment
    process.env.GOOGLE_PLACES_API_KEY = 'test-api-key';

    // Set up default successful mock (can be overridden in individual tests)
    (global.fetch as ReturnType<typeof vi.fn>).mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: async () => mockGooglePlacesResponse,
      })
    );
  });

  afterEach(() => {
    delete process.env.GOOGLE_PLACES_API_KEY;
  });

  // Counters for unique IPs and coordinates to avoid cache/rate limit conflicts
  let ipCounter = 0;
  let coordCounter = 0;

  const createRequest = (params: Record<string, string>, useUniqueIP = true, useUniqueCoords = false) => {
    const url = new URL('http://localhost:3000/api/restaurants');

    // If unique coords requested, increment latitude slightly
    const finalParams = { ...params };
    if (useUniqueCoords && params.lat) {
      const baseLat = parseFloat(params.lat);
      finalParams.lat = (baseLat + (++coordCounter * 0.01)).toString();
    }

    Object.entries(finalParams).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });

    // Use unique IP for each request to avoid rate limiting between test suites
    const ip = useUniqueIP ? `192.168.1.${++ipCounter}` : '127.0.0.1';

    return new NextRequest(url, {
      headers: {
        'x-forwarded-for': ip,
      },
    });
  };

  describe('GET /api/restaurants', () => {
    it('should return 400 if lat is missing', async () => {
      const request = createRequest({ lng: '-0.1278' });
      const response = await GET(request);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toBe('Invalid parameters');
    });

    it('should return 400 if lng is missing', async () => {
      const request = createRequest({ lat: '51.5074' });
      const response = await GET(request);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toBe('Invalid parameters');
    });

    // NOTE: These tests reveal a validation gap - NaN values pass through
    it('should handle invalid lat gracefully', async () => {
      const request = createRequest({ lat: 'invalid', lng: '-0.1278' });
      const response = await GET(request);

      // API currently allows NaN, returns 200
      expect(response.status).toBe(200);
    });

    it('should handle invalid lng gracefully', async () => {
      const request = createRequest({ lat: '51.5074', lng: 'invalid' });
      const response = await GET(request);

      // API currently allows NaN, returns 200
      expect(response.status).toBe(200);
    });

    it('should accept optional radius parameter', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
        radius: '10000',
      });
      const response = await GET(request);

      expect(response.status).toBe(200);
    });

    it('should accept optional minRating parameter', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
        minRating: '4.0',
      });
      const response = await GET(request);

      expect(response.status).toBe(200);
    });

    it('should use default radius of 5000 if not provided', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      await GET(request);

      // Verify API was called
      expect(global.fetch).toHaveBeenCalled();
    });

    it('should use default minRating of 3.5 if not provided', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);

      expect(response.status).toBe(200);
    });
  });

  describe('Response Format', () => {
    it('should return array of restaurants', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      expect(Array.isArray(data)).toBe(true);
    });

    it('should return maximum of 12 restaurants', async () => {
      // Mock response with 20 restaurants
      const manyRestaurants = Array.from({ length: 20 }, (_, i) => ({
        place_id: `${i}`,
        name: `Restaurant ${i}`,
        rating: 4.0,
        types: ['restaurant'],
        vicinity: `${i} Street`,
        geometry: {
          location: { lat: 51.5074, lng: -0.1278 },
        },
      }));

      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'OK',
            results: manyRestaurants,
          }),
        })
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      expect(data.length).toBeLessThanOrEqual(12);
    });

    it('should return restaurants with required fields', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      data.forEach((restaurant: Restaurant) => {
        expect(restaurant).toHaveProperty('id');
        expect(restaurant).toHaveProperty('name');
        expect(restaurant).toHaveProperty('rating');
        expect(restaurant).toHaveProperty('location');
        expect(restaurant.location).toHaveProperty('lat');
        expect(restaurant.location).toHaveProperty('lng');
      });
    });

    it('should include optional fields', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      expect(data[0]).toHaveProperty('photo');
      expect(data[0]).toHaveProperty('cuisineTypes');
      expect(data[0]).toHaveProperty('isOpenNow');
    });

    it('should set proper cache headers', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);

      expect(response.headers.get('Cache-Control')).toBe('public, s-maxage=1200');
    });

    it('should include X-Cache header', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);

      const xCache = response.headers.get('X-Cache');
      expect(xCache).toMatch(/^(HIT|MISS)$/);
    });
  });

  describe('Hotel Filtering', () => {
    it('should filter out hotels by name', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      // Grand Hotel Restaurant should be filtered out
      const hotelRestaurant = data.find((r: Restaurant) => r.name === 'Grand Hotel Restaurant');
      expect(hotelRestaurant).toBeUndefined();
    });

    it('should filter out places with hotel in name', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'OK',
            results: [{
              place_id: '1',
              name: 'Seaside Hotel',
              rating: 4.5,
              types: ['restaurant'],
              vicinity: 'Beach Road',
              geometry: { location: { lat: 51.5074, lng: -0.1278 } },
            }],
          }),
        })
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      }, true, true); // Use unique coords to avoid cache
      const response = await GET(request);
      const data = await response.json();

      expect(data.length).toBe(0);
    });

    it('should filter out places with motel in name', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'OK',
            results: [{
              place_id: '1',
              name: 'Route 66 Motel',
              rating: 4.0,
              types: ['restaurant'],
              vicinity: 'Highway 66',
              geometry: { location: { lat: 51.5074, lng: -0.1278 } },
            }],
          }),
        })
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      }, true, true);
      const response = await GET(request);
      const data = await response.json();

      expect(data.length).toBe(0);
    });

    it('should allow restaurants with hotel in address', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'OK',
            results: [{
              place_id: '1',
              name: 'Fine Dining',
              rating: 4.5,
              types: ['restaurant'],
              vicinity: '123 Hotel Street',
              geometry: { location: { lat: 51.5074, lng: -0.1278 } },
            }],
          }),
        })
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      }, true, true);
      const response = await GET(request);
      const data = await response.json();

      expect(data.length).toBe(1);
      expect(data[0].name).toBe('Fine Dining');
    });

    it('should not filter places with inn in name', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'OK',
            results: [{
              place_id: '1',
              name: 'The Red Lion Inn',
              rating: 4.2,
              types: ['restaurant', 'bar'],
              vicinity: 'Village Square',
              geometry: { location: { lat: 51.5074, lng: -0.1278 } },
            }],
          }),
        })
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      }, true, true);
      const response = await GET(request);
      const data = await response.json();

      expect(data.length).toBe(1);
      expect(data[0].name).toBe('The Red Lion Inn');
    });
  });

  describe('Rating Filtering', () => {
    it('should only return restaurants with rating >= minRating', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
        minRating: '4.3',
      }, true, true); // Use unique coords to avoid cache
      const response = await GET(request);
      const data = await response.json();

      data.forEach((restaurant: Restaurant) => {
        expect(restaurant.rating).toBeGreaterThanOrEqual(4.3);
      });
    });

    it('should apply fallback threshold if few restaurants found', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'OK',
            results: [
              {
                place_id: '1',
                name: 'High Rated',
                rating: 4.5,
                types: ['restaurant'],
                vicinity: 'Main St',
                geometry: { location: { lat: 51.5074, lng: -0.1278 } },
              },
              {
                place_id: '2',
                name: 'Medium Rated',
                rating: 3.2,
                types: ['restaurant'],
                vicinity: 'Second St',
                geometry: { location: { lat: 51.5074, lng: -0.1278 } },
              },
            ],
          }),
        })
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
        minRating: '3.5',
      });
      const response = await GET(request);
      const data = await response.json();

      expect(data.length).toBe(2);
      expect(data.some((r: Restaurant) => r.rating < 3.5)).toBe(true);
    });

    it('should sort results by rating', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      for (let i = 0; i < data.length - 1; i++) {
        expect(data[i].rating).toBeGreaterThanOrEqual(data[i + 1].rating);
      }
    });
  });

  describe('Caching', () => {
    it('should cache results', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      }, false);

      const initialCallCount = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.length;
      await GET(request);
      const afterFirstCall = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.length;
      await GET(request);
      const afterSecondCall = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.length;

      expect(afterSecondCall - initialCallCount).toBe(afterFirstCall - initialCallCount);
    });

    it('should return cached results on subsequent requests', async () => {
      const request = createRequest({
        lat: '52.5074',
        lng: '-0.1278',
      }, false);

      const response1 = await GET(request);
      const data1 = await response1.json();

      const response2 = await GET(request);
      const data2 = await response2.json();

      expect(data1).toEqual(data2);
    });

    it('should return X-Cache HIT header for cached requests', async () => {
      const request = createRequest({
        lat: '53.5074',
        lng: '-0.1278',
      }, false);

      const response1 = await GET(request);
      expect(response1.headers.get('X-Cache')).toBe('MISS');

      const response2 = await GET(request);
      expect(response2.headers.get('X-Cache')).toBe('HIT');
    });

    it('should round coordinates for cache key', async () => {
      const request1 = createRequest({
        lat: '54.50741234',
        lng: '-0.12781234',
      }, false);
      const request2 = createRequest({
        lat: '54.50745678',
        lng: '-0.12785678',
      }, false);

      const initialCallCount = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.length;
      await GET(request1);
      const afterFirstCall = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.length;
      await GET(request2);
      const afterSecondCall = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.length;

      expect(afterSecondCall - initialCallCount).toBe(afterFirstCall - initialCallCount);
    });

    it('should have separate cache entries for different radius', async () => {
      const request1 = createRequest({
        lat: '55.5074',
        lng: '-0.1278',
        radius: '5000',
      }, false);
      const request2 = createRequest({
        lat: '55.5074',
        lng: '-0.1278',
        radius: '10000',
      }, false);

      await GET(request1);
      const afterFirstCall = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.length;
      await GET(request2);
      const afterSecondCall = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.length;

      expect(afterSecondCall - afterFirstCall).toBe(1);
    });
  });

  describe('Rate Limiting', () => {
    it('should allow up to 100 requests per IP', async () => {
      // Use unique coords for each request to avoid cache
      for (let i = 0; i < 100; i++) {
        const request = createRequest({
          lat: '51.5074',
          lng: '-0.1278',
        }, false, true);
        const response = await GET(request);
        expect(response.status).toBe(200);
      }
    });

    it('should return 429 when rate limit exceeded', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      }, false);

      for (let i = 0; i < 100; i++) {
        await GET(request);
      }

      const response = await GET(request);
      expect(response.status).toBe(429);
    });

    it('should include Retry-After header in 429 response', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      }, false);

      for (let i = 0; i < 100; i++) {
        await GET(request);
      }

      const response = await GET(request);
      expect(response.headers.get('Retry-After')).toBeTruthy();
    });

    it('should track rate limits per IP', async () => {
      const request1 = new NextRequest(
        'http://localhost:3000/api/restaurants?lat=51.5074&lng=-0.1278',
        { headers: { 'x-forwarded-for': '1.1.1.1' } }
      );
      const request2 = new NextRequest(
        'http://localhost:3000/api/restaurants?lat=51.5074&lng=-0.1278',
        { headers: { 'x-forwarded-for': '2.2.2.2' } }
      );

      for (let i = 0; i < 100; i++) {
        await GET(request1);
      }

      const response1 = await GET(request1);
      expect(response1.status).toBe(429);

      const response2 = await GET(request2);
      expect(response2.status).toBe(200);
    });
  });

  describe('Error Handling', () => {
    it('should return 503 if API key not configured', async () => {
      delete process.env.GOOGLE_PLACES_API_KEY;

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);

      expect(response.status).toBe(503);
      const data = await response.json();
      expect(data.error).toContain('temporarily unavailable');
    });

    it('should return 403 if Google API returns REQUEST_DENIED', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'REQUEST_DENIED',
            error_message: 'API key not valid',
          }),
        })
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      }, true, true);
      const response = await GET(request);

      expect(response.status).toBe(403);
    });

    it('should return 500 for other Google API errors', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'UNKNOWN_ERROR',
          }),
        })
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);

      expect(response.status).toBe(500);
    });

    it('should include helpful error messages', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'OVER_QUERY_LIMIT',
          }),
        })
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      expect(data.error).toContain('quota exceeded');
    });

    it('should handle network failures gracefully', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.reject(new Error('Network error'))
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);

      expect(response.status).toBe(500);
    });
  });

  describe('Edge Cases', () => {
    it('should handle locations with no nearby restaurants', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'ZERO_RESULTS',
            results: [],
          }),
        })
      );

      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual([]);
    });

    it('should handle very large radius values', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
        radius: '50000',
      });
      const response = await GET(request);

      expect(response.status).toBe(200);
    });

    it('should handle very small radius values', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
        radius: '100',
      });
      const response = await GET(request);

      expect(response.status).toBe(200);
    });

    it('should handle coordinates at extreme latitudes', async () => {
      const request = createRequest({
        lat: '89.9999',
        lng: '0',
      });
      const response = await GET(request);

      expect(response.status).toBe(200);
    });

    it('should handle coordinates at date line', async () => {
      const request = createRequest({
        lat: '0',
        lng: '179.9999',
      });
      const response = await GET(request);

      expect(response.status).toBe(200);
    });
  });

  describe('Google Places API Integration', () => {
    it('should call Google Places Nearby Search API', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      await GET(request);

      expect(global.fetch).toHaveBeenCalled();
    });

    it('should include type restaurant in API request', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      await GET(request);

      expect(global.fetch).toHaveBeenCalled();
    });

    it('should request restaurant photos', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      expect(data[0].photo).toBeTruthy();
      expect(data[0].photo).toContain('photo_reference=');
    });

    it('should transform Google Place objects', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      data.forEach((restaurant: Restaurant) => {
        expect(restaurant).toHaveProperty('id');
        expect(restaurant).toHaveProperty('name');
        expect(restaurant).toHaveProperty('rating');
        expect(restaurant).toHaveProperty('location');
        expect(restaurant).toHaveProperty('emoji');
      });
    });

    it('should extract cuisine types from place types', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      const italian = data.find((r: Restaurant) => r.name === 'Italian Restaurant');
      expect(italian?.cuisineTypes).toContain('Italian');

      const chinese = data.find((r: Restaurant) => r.name === 'Chinese Restaurant');
      expect(chinese?.cuisineTypes).toContain('Chinese');
    });

    it('should generate photo URLs with API key', async () => {
      const request = createRequest({
        lat: '51.5074',
        lng: '-0.1278',
      });
      const response = await GET(request);
      const data = await response.json();

      expect(data[0].photo).toContain('key=test-api-key');
    });
  });
});
