import { useState, useEffect } from 'react';

export interface Location {
  lat: number;
  lng: number;
  address?: string;
}

export type GeolocationError =
  | 'PERMISSION_DENIED'
  | 'POSITION_UNAVAILABLE'
  | 'TIMEOUT'
  | null;

export interface GeolocationState {
  location: Location | null;
  isLoading: boolean;
  error: GeolocationError;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      setState({
        location: null,
        isLoading: false,
        error: 'POSITION_UNAVAILABLE',
      });
      return;
    }

    // Try to get location from sessionStorage first
    const cached = sessionStorage.getItem('foodspin_location');
    if (cached) {
      try {
        const location = JSON.parse(cached);
        const age = Date.now() - location.timestamp;

        // Use cached location if less than 1 hour old
        if (age < 60 * 60 * 1000) {
          setState({
            location: {
              lat: location.lat,
              lng: location.lng,
              address: location.address,
            },
            isLoading: false,
            error: null,
          });
          return;
        }
      } catch {
        // Invalid cache, continue to fetch
      }
    }

    // Request current position
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location: Location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        // Try to get address via reverse geocoding
        try {
          const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${location.lat},${location.lng}&key=${process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY}`
          );
          const data = await response.json();

          if (data.results && data.results[0]) {
            // Get city name from address components
            const addressComponents = data.results[0].address_components;
            const city = addressComponents.find((c: { types: string[] }) =>
              c.types.includes('locality') || c.types.includes('postal_town')
            );
            const country = addressComponents.find((c: { types: string[] }) =>
              c.types.includes('country')
            );

            location.address = city && country
              ? `${city.long_name}, ${country.short_name}`
              : data.results[0].formatted_address;
          }
        } catch {
          // If reverse geocoding fails, continue without address
        }

        // Save to sessionStorage
        sessionStorage.setItem('foodspin_location', JSON.stringify({
          ...location,
          timestamp: Date.now(),
        }));

        setState({
          location,
          isLoading: false,
          error: null,
        });
      },
      (error) => {
        let errorType: GeolocationError = 'POSITION_UNAVAILABLE';

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorType = 'PERMISSION_DENIED';
            break;
          case error.POSITION_UNAVAILABLE:
            errorType = 'POSITION_UNAVAILABLE';
            break;
          case error.TIMEOUT:
            errorType = 'TIMEOUT';
            break;
        }

        setState({
          location: null,
          isLoading: false,
          error: errorType,
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 10000, // 10 seconds
        maximumAge: 60 * 60 * 1000, // Accept 1 hour old position
      }
    );
  }, []);

  const refetch = () => {
    setState({
      location: null,
      isLoading: true,
      error: null,
    });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location: Location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        // Try to get address via reverse geocoding
        try {
          const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${location.lat},${location.lng}&key=${process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY}`
          );
          const data = await response.json();

          if (data.results && data.results[0]) {
            // Get city name from address components
            const addressComponents = data.results[0].address_components;
            const city = addressComponents.find((c: { types: string[] }) =>
              c.types.includes('locality') || c.types.includes('postal_town')
            );
            const country = addressComponents.find((c: { types: string[] }) =>
              c.types.includes('country')
            );

            location.address = city && country
              ? `${city.long_name}, ${country.short_name}`
              : data.results[0].formatted_address;
          }
        } catch {
          // If reverse geocoding fails, continue without address
        }

        sessionStorage.setItem('foodspin_location', JSON.stringify({
          ...location,
          timestamp: Date.now(),
        }));

        setState({
          location,
          isLoading: false,
          error: null,
        });
      },
      (error) => {
        let errorType: GeolocationError = 'POSITION_UNAVAILABLE';

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorType = 'PERMISSION_DENIED';
            break;
          case error.POSITION_UNAVAILABLE:
            errorType = 'POSITION_UNAVAILABLE';
            break;
          case error.TIMEOUT:
            errorType = 'TIMEOUT';
            break;
        }

        setState({
          location: null,
          isLoading: false,
          error: errorType,
        });
      }
    );
  };

  return { ...state, refetch };
}
