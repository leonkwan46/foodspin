// Google Maps JavaScript API type declarations
declare namespace google {
  namespace maps {
    interface GeocoderResult {
      geometry: {
        location: {
          lat: () => number;
          lng: () => number;
        };
      };
      formatted_address?: string;
    }

    class Geocoder {
      geocode(
        request: { placeId: string },
        callback: (results: GeocoderResult[] | null, status: GeocoderStatus) => void
      ): void;
    }

    namespace places {
      interface AutocompletePrediction {
        place_id: string;
        description: string;
        structured_formatting?: {
          main_text: string;
          secondary_text: string;
        };
      }

      class AutocompleteService {
        getPlacePredictions(
          request: { input: string; types?: string[] },
          callback: (predictions: AutocompletePrediction[] | null, status: PlacesServiceStatus) => void
        ): void;
      }

      enum PlacesServiceStatus {
        OK = 'OK',
        ZERO_RESULTS = 'ZERO_RESULTS',
        INVALID_REQUEST = 'INVALID_REQUEST',
        OVER_QUERY_LIMIT = 'OVER_QUERY_LIMIT',
        REQUEST_DENIED = 'REQUEST_DENIED',
        UNKNOWN_ERROR = 'UNKNOWN_ERROR',
      }
    }

    enum GeocoderStatus {
      OK = 'OK',
      ZERO_RESULTS = 'ZERO_RESULTS',
      INVALID_REQUEST = 'INVALID_REQUEST',
      OVER_QUERY_LIMIT = 'OVER_QUERY_LIMIT',
      REQUEST_DENIED = 'REQUEST_DENIED',
      UNKNOWN_ERROR = 'UNKNOWN_ERROR',
    }
  }
}
