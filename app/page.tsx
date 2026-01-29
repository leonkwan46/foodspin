'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GridSpinner from '@/components/GridSpinner';
import LocationInput from '@/components/LocationInput';
import ErrorState from '@/components/ErrorState';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Restaurant } from '@/types/restaurant';
import { useGeolocation } from '@/lib/hooks/useGeolocation';
import { useRestaurants } from '@/lib/hooks/useRestaurants';
import { useDebounce } from '@/lib/hooks/useDebounce';
import { getMockRestaurants } from '@/lib/mockRestaurants';

export default function Home() {
  const { location: autoLocation, isLoading: locationLoading, error: locationError, refetch } = useGeolocation();

  const [manualLocation, setManualLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [useMockData, setUseMockData] = useState(false);
  const [searchRadius, setSearchRadius] = useState(10000); // Default 10km

  // Debounce the search radius to avoid excessive API calls
  const debouncedRadius = useDebounce(searchRadius, 500);

  // Determine which location to use (manual takes precedence)
  const location = manualLocation || autoLocation;

  const { restaurants: liveRestaurants, isLoading: restaurantsLoading, error: restaurantsError } = useRestaurants({ location, radius: debouncedRadius });

  // Check for cached manual location on mount
  useEffect(() => {
    const cached = sessionStorage.getItem('foodspin_manual_location');
    if (cached) {
      try {
        const data = JSON.parse(cached);
        const age = Date.now() - data.timestamp;
        if (age < 60 * 60 * 1000) { // 1 hour
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setManualLocation(data);
           
          setShowManualEntry(false);
        }
      } catch {
        // Invalid cache
      }
    }
  }, []);

  // Show manual entry if location permission denied
  useEffect(() => {
    if (locationError === 'PERMISSION_DENIED' && !manualLocation) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowManualEntry(true);
    }
  }, [locationError, manualLocation]);

  // Determine which data to use
  useEffect(() => {
    if (liveRestaurants.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRestaurants(liveRestaurants);
       
      setUseMockData(false);
    } else if (!locationLoading && !restaurantsLoading && locationError && !manualLocation) {
      // If location failed and no manual location, use mock data
       
      setRestaurants(getMockRestaurants(12));
       
      setUseMockData(true);
    }
  }, [liveRestaurants, locationLoading, restaurantsLoading, locationError, manualLocation]);

  const handleManualLocationSelect = (lat: number, lng: number, address: string) => {
    setManualLocation({ lat, lng, address });
    setShowManualEntry(false);
    setUseMockData(false);
  };

  const handleUseMyLocation = () => {
    setManualLocation(null);
    sessionStorage.removeItem('foodspin_manual_location');
    setShowManualEntry(false);
    refetch();
  };

  const isLoading = locationLoading || restaurantsLoading;

  const handleRetry = () => {
    if (manualLocation) {
      // Clear manual location and retry auto-location
      setManualLocation(null);
      sessionStorage.removeItem('foodspin_manual_location');
    }
    refetch();
  };

  const handleUseSampleData = () => {
    setRestaurants(getMockRestaurants(12));
    setUseMockData(true);
  };

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen overflow-hidden">
        {/* Gradient background - static for performance */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50" />

        {/* Static orbs - removed animation */}
        <div className="absolute top-20 left-10 w-96 h-96 bg-gradient-to-br from-orange-300/15 to-amber-400/15 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-br from-amber-300/15 to-yellow-400/15 rounded-full blur-3xl" />

        <main className="relative flex min-h-screen flex-col items-center justify-center px-6 py-12">
          <div className="max-w-6xl w-full space-y-12">
          {/* Header */}
          <div className="flex items-start justify-center gap-6">
            {/* Left side: Title and tagline */}
            <div className="space-y-2">
              <h1 className="text-5xl md:text-6xl font-black text-gray-900">
                Food<span
                  style={{
                    background: 'linear-gradient(135deg, #FF6B35, #F7931E, #FDC830)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >Spin</span>
              </h1>
              <p className="text-xl text-gray-700 font-medium">
                Let fate decide your next meal
              </p>
            </div>

            {/* Divider - always show when there's location info or input */}
            {(location || showManualEntry || locationLoading) && (
              <>
                <div className="h-20 w-px bg-gray-300 self-center" />

                {/* Location status or input with animation */}
                <div className="relative min-w-[300px] self-center">
                  <AnimatePresence mode="wait">
                    {!showManualEntry ? (
                      <motion.div
                        key="location-display"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.2 }}
                        className="text-left space-y-2"
                      >
                        {locationLoading && !location ? (
                          <p className="text-lg font-semibold text-gray-700 animate-pulse">
                            📍 Detecting your location...
                          </p>
                        ) : location ? (
                          <>
                            <p className="text-lg font-semibold text-gray-700">
                              📍 {location.address || `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}
                            </p>
                            <div className="flex flex-col gap-2">
                              <button
                                onClick={() => setShowManualEntry(true)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-lg transition-all border border-orange-200 w-fit"
                              >
                                <svg className="w-4 h-4" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                                  <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                Change location
                              </button>

                              {/* Search Radius Slider */}
                              <div className="w-full max-w-xs">
                                <div className="flex items-center justify-between mb-1">
                                  <label htmlFor="radius-slider" className="text-xs font-medium text-gray-600">Search radius</label>
                                  <span
                                    className="text-xs font-bold text-orange-600"
                                    aria-live="polite"
                                    aria-atomic="true"
                                  >
                                    {(searchRadius / 1000).toFixed(1)}km
                                  </span>
                                </div>
                                <input
                                  id="radius-slider"
                                  type="range"
                                  min="1000"
                                  max="10000"
                                  step="500"
                                  value={searchRadius}
                                  onChange={(e) => setSearchRadius(Number(e.target.value))}
                                  aria-label="Search radius in kilometres"
                                  aria-valuemin={1}
                                  aria-valuemax={10}
                                  aria-valuenow={searchRadius / 1000}
                                  aria-valuetext={`${(searchRadius / 1000).toFixed(1)} kilometres`}
                                  className="w-full h-2 bg-orange-100 rounded-lg appearance-none cursor-pointer slider"
                                  style={{
                                    background: `linear-gradient(to right, #FB923C 0%, #FB923C ${((searchRadius - 1000) / 9000) * 100}%, #FED7AA ${((searchRadius - 1000) / 9000) * 100}%, #FED7AA 100%)`
                                  }}
                                />
                                <div className="flex justify-between text-xs text-gray-400 mt-1">
                                  <span>1km</span>
                                  <span>3km</span>
                                  <span>5km</span>
                                  <span>7km</span>
                                  <span>10km</span>
                                </div>
                              </div>
                            </div>
                          </>
                        ) : null}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="location-input"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.2 }}
                        className="text-left"
                      >
                        <LocationInput
                          onLocationSelect={handleManualLocationSelect}
                          onUseMyLocation={handleUseMyLocation}
                          showUseMyLocation={!locationError || locationError !== 'POSITION_UNAVAILABLE'}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}

            {useMockData && !showManualEntry && (
              <>
                <div className="h-20 w-px bg-gray-300 self-center" />

                {/* Mock data status */}
                <div className="text-left self-center">
                  <p className="text-lg font-semibold text-gray-700">
                    Using sample restaurants
                  </p>
                  <button
                    onClick={() => setShowManualEntry(true)}
                    className="text-xs text-orange-600 hover:text-orange-700 underline font-medium"
                  >
                    Enter your location
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Error display */}
          {restaurantsError && !useMockData && !isLoading && (
            <ErrorState
              type={restaurantsError.type}
              message={restaurantsError.message}
              retryAfter={restaurantsError.retryAfter}
              onRetry={handleRetry}
              onFallback={handleUseSampleData}
            />
          )}

          {/* Location error */}
          {locationError && !manualLocation && !showManualEntry && !isLoading && (
            <ErrorState
              type="location_unavailable"
              message={
                locationError === 'PERMISSION_DENIED'
                  ? 'Location permission denied. Enable location services or enter your location manually.'
                  : locationError === 'TIMEOUT'
                  ? 'Location request timed out. Please try again or enter your location manually.'
                  : 'Unable to determine your location. Please enter it manually.'
              }
              onRetry={handleRetry}
              onFallback={() => setShowManualEntry(true)}
            />
          )}

          {/* Grid Spinner */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-[550px] gap-4">
              <div className="text-2xl font-bold text-gray-600 animate-pulse">
                {locationLoading ? '🔍 Finding your location...' : '🍽️ Finding delicious options...'}
              </div>
            </div>
          ) : restaurants.length > 0 && !restaurantsError ? (
            <GridSpinner
              restaurants={restaurants}
              isLoading={isLoading}
              onSpinComplete={(restaurant) => {
                console.log('Selected restaurant:', restaurant);
              }}
            />
          ) : null}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  );
}
