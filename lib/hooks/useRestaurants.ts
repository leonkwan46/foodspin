import { useState, useEffect } from 'react';
import { Restaurant } from '@/types/restaurant';
import { Location } from './useGeolocation';

interface UseRestaurantsParams {
  location: Location | null;
  radius?: number;
  minRating?: number;
}

export type RestaurantError = {
  type: 'no_restaurants' | 'api_failure' | 'api_denied' | 'rate_limit' | 'network_error' | 'generic';
  message: string;
  retryAfter?: number;
};

export function useRestaurants({
  location,
  radius = 10000,
  minRating = 3.5,
}: UseRestaurantsParams) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<RestaurantError | null>(null);

  useEffect(() => {
    if (!location) {
      return;
    }

    let mounted = true;

    async function fetchRestaurants() {
      if (!location) return; // Type guard

      setIsLoading(true);
      setError(null);

      try {
        const url = new URL('/api/restaurants', window.location.origin);
        url.searchParams.append('lat', location.lat.toString());
        url.searchParams.append('lng', location.lng.toString());
        url.searchParams.append('radius', radius.toString());
        url.searchParams.append('minRating', minRating.toString());

        const response = await fetch(url.toString());

        if (!response.ok) {
          if (response.status === 429) {
            const retryAfter = parseInt(response.headers.get('Retry-After') || '3600', 10);
            throw {
              type: 'rate_limit',
              message: 'Too many requests. Please wait a moment and try again.',
              retryAfter,
            };
          }
          if (response.status === 403) {
            const errorData = await response.json().catch(() => ({ error: 'API access denied' }));
            throw {
              type: 'api_denied',
              message: errorData.error || 'API access denied. Check Google Cloud Console setup.',
            };
          }
          if (response.status === 404 || response.status === 204) {
            throw {
              type: 'no_restaurants',
              message: 'No restaurants found in this area. Try increasing the search radius.',
            };
          }
          throw {
            type: 'api_failure',
            message: 'Failed to fetch restaurants. Please try again.',
          };
        }

        const data = await response.json();

        if (mounted) {
          // Check if we got an empty array
          if (!Array.isArray(data) || data.length === 0) {
            throw {
              type: 'no_restaurants',
              message: 'No restaurants found in this area. Try adjusting your search criteria.',
            };
          }

          // Calculate distance for each restaurant
          const restaurantsWithDistance = data.map((restaurant: Restaurant) => ({
            ...restaurant,
            distance: calculateDistance(
              location.lat,
              location.lng,
              restaurant.location.lat,
              restaurant.location.lng
            ),
          }));

          setRestaurants(restaurantsWithDistance);
        }
      } catch (err: unknown) {
        if (mounted) {
          // Determine error type
          let errorType: RestaurantError['type'] = 'generic';
          let errorMessage = 'Failed to fetch restaurants';
          let retryAfter: number | undefined;

          if (err && typeof err === 'object' && 'type' in err) {
            errorType = (err as RestaurantError).type;
            errorMessage = (err as RestaurantError).message;
            retryAfter = (err as RestaurantError).retryAfter;
          } else if (err instanceof Error && err.message?.includes('fetch')) {
            errorType = 'network_error';
            errorMessage = 'Network connection failed. Please check your internet.';
          }

          setError({
            type: errorType,
            message: errorMessage,
            retryAfter,
          });

          // Try to load from cache (stale-while-revalidate pattern)
          const cached = sessionStorage.getItem(`foodspin_restaurants_${location.lat.toFixed(3)}_${location.lng.toFixed(3)}`);
          if (cached) {
            try {
              const cachedData = JSON.parse(cached);
              const age = Date.now() - cachedData.timestamp;

              // Use cache if less than 1 hour old
              if (age < 60 * 60 * 1000) {
                setRestaurants(cachedData.restaurants);
                // Don't clear the error - keep showing it with cached data
              }
            } catch {
              // Invalid cache
            }
          }
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    fetchRestaurants();

    return () => {
      mounted = false;
    };
  }, [location, radius, minRating]);

  // Save to sessionStorage when restaurants change
  useEffect(() => {
    if (restaurants.length > 0 && location) {
      sessionStorage.setItem(
        `foodspin_restaurants_${location.lat.toFixed(3)}_${location.lng.toFixed(3)}`,
        JSON.stringify({
          restaurants,
          timestamp: Date.now(),
        })
      );
    }
  }, [restaurants, location]);

  return { restaurants, isLoading, error };
}

// Haversine formula to calculate distance between two coordinates in km
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}
