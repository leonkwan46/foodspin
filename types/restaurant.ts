export interface Restaurant {
  id: string;
  name: string;
  rating: number;
  userRatingsTotal?: number;
  priceLevel?: number;
  cuisineTypes?: string[];
  address: string;
  distance?: number;
  location: {
    lat: number;
    lng: number;
  };
  photo?: string;
  isOpenNow?: boolean;
  emoji?: string;
}

export interface Location {
  lat: number;
  lng: number;
}

export interface SpinnerConfig {
  minRating: number;
  searchRadius: number;
  maxResults: number;
  mealTime?: 'breakfast' | 'lunch' | 'dinner';
}
