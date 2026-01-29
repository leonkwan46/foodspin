'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface LocationInputProps {
  onLocationSelect: (lat: number, lng: number, address: string) => void;
  onUseMyLocation?: () => void;
  showUseMyLocation?: boolean;
}

export default function LocationInput({
  onLocationSelect,
  onUseMyLocation,
  showUseMyLocation = true,
}: LocationInputProps) {
  const [address, setAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompletePrediction[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Initialize Google Places Autocomplete Service
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const geocoder = useRef<google.maps.Geocoder | null>(null);
  const [scriptError, setScriptError] = useState<string | null>(null);

  useEffect(() => {
    // Dynamically import the loader to avoid SSR issues
    import('@/lib/utils/google-maps-loader')
      .then(({ loadGoogleMaps }) => loadGoogleMaps())
      .then(() => {
        if (typeof google !== 'undefined' && google.maps) {
          autocompleteService.current = new google.maps.places.AutocompleteService();
          geocoder.current = new google.maps.Geocoder();
        }
      })
      .catch((err) => {
        console.error('Failed to load Google Maps:', err);
        setScriptError(err.message || 'Failed to load Google Maps');
      });
  }, []);

  const handleInputChange = async (value: string) => {
    setAddress(value);
    setError(null);

    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    if (!autocompleteService.current) {
      setError('Location service not ready. Please try again.');
      return;
    }

    try {
      autocompleteService.current.getPlacePredictions(
        {
          input: value,
          types: ['geocode', 'establishment'],
        },
        (predictions, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            setSuggestions(predictions);
            setSelectedIndex(-1);
          } else {
            setSuggestions([]);
          }
        }
      );
    } catch (err) {
      console.error('Autocomplete error:', err);
      setSuggestions([]);
    }
  };

  const handleSelectSuggestion = async (placeId: string, description: string) => {
    if (!geocoder.current) {
      setError('Geocoding service not ready');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuggestions([]);
    setAddress(description);

    try {
      geocoder.current.geocode({ placeId }, (results, status) => {
        if (status === google.maps.GeocoderStatus.OK && results && results[0]) {
          const location = results[0].geometry.location;
          onLocationSelect(location.lat(), location.lng(), description);

          // Save to sessionStorage
          sessionStorage.setItem('foodspin_manual_location', JSON.stringify({
            lat: location.lat(),
            lng: location.lng(),
            address: description,
            timestamp: Date.now(),
          }));
        } else {
          setError('Unable to find that location. Please try another search.');
        }
        setIsLoading(false);
      });
    } catch (err) {
      console.error('Geocoding error:', err);
      setError('Failed to geocode location. Please try again.');
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && suggestions[selectedIndex]) {
          handleSelectSuggestion(
            suggestions[selectedIndex].place_id,
            suggestions[selectedIndex].description
          );
        }
        break;
      case 'Escape':
        setSuggestions([]);
        setSelectedIndex(-1);
        break;
    }
  };

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0 && suggestionsRef.current) {
      const selectedElement = suggestionsRef.current.children[selectedIndex] as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({
          block: 'nearest',
          behavior: 'smooth',
        });
      }
    }
  }, [selectedIndex]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-lg mx-auto space-y-4"
    >
      {/* Manual Input */}
      <div className="relative">
        <label
          htmlFor="location-input"
          className="block text-sm font-semibold text-gray-700 mb-2"
        >
          📍 Enter your location
        </label>

        <div className="relative">
          <input
            ref={inputRef}
            id="location-input"
            type="text"
            value={address}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g., San Francisco, CA or 123 Main St"
            disabled={isLoading}
            className="w-full px-4 py-3 pr-12 rounded-xl border-2 border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Enter your location"
            aria-describedby={error ? 'location-error' : undefined}
            aria-autocomplete="list"
            aria-controls="location-suggestions"
            autoComplete="off"
          />

          {isLoading && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>

        {/* Helper Text */}
        <p className="text-xs text-gray-600 mt-2">
          Type your city, address, or landmark to search for nearby restaurants
        </p>

        {/* Suggestions Dropdown */}
        {suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            id="location-suggestions"
            role="listbox"
            className="absolute z-50 w-full mt-2 bg-white rounded-xl border-2 border-gray-200 shadow-xl max-h-64 overflow-y-auto"
          >
            {suggestions.map((suggestion, index) => (
              <button
                key={suggestion.place_id}
                role="option"
                aria-selected={selectedIndex === index}
                onClick={() => handleSelectSuggestion(suggestion.place_id, suggestion.description)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`w-full px-4 py-3 text-left hover:bg-orange-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                  selectedIndex === index ? 'bg-orange-100' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">📍</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {suggestion.structured_formatting?.main_text || suggestion.description}
                    </p>
                    {suggestion.structured_formatting?.secondary_text && (
                      <p className="text-xs text-gray-600 truncate">
                        {suggestion.structured_formatting.secondary_text}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error Message */}
      {(error || scriptError) && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          id="location-error"
          role="alert"
          className="p-4 rounded-xl bg-red-50 border-2 border-red-200"
        >
          <p className="text-sm text-red-800 font-medium">
            {scriptError || error}
          </p>
          {scriptError && scriptError.includes('not configured') && (
            <p className="text-xs text-red-600 mt-2">
              Add NEXT_PUBLIC_GOOGLE_PLACES_API_KEY to your .env.local file
            </p>
          )}
        </motion.div>
      )}

      {/* Use My Location Button */}
      {showUseMyLocation && onUseMyLocation && (
        <div className="flex items-center justify-center pt-2">
          <button
            onClick={onUseMyLocation}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-lg transition-all border border-orange-200"
          >
            <svg className="w-4 h-4" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
              <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Use My Location
          </button>
        </div>
      )}
    </motion.div>
  );
}
