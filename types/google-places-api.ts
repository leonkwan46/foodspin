// Google Places API response types
export interface GooglePlacePhoto {
  photo_reference: string;
  height: number;
  width: number;
}

export interface GooglePlaceGeometry {
  location: {
    lat: number;
    lng: number;
  };
}

export interface GooglePlace {
  place_id: string;
  name: string;
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  types?: string[];
  vicinity?: string;
  formatted_address?: string;
  geometry: GooglePlaceGeometry;
  photos?: GooglePlacePhoto[];
  opening_hours?: {
    open_now?: boolean;
  };
}

export interface GooglePlacesResponse {
  results: GooglePlace[];
  status: 'OK' | 'ZERO_RESULTS' | 'REQUEST_DENIED' | 'INVALID_REQUEST' | 'OVER_QUERY_LIMIT' | 'UNKNOWN_ERROR';
  error_message?: string;
}
