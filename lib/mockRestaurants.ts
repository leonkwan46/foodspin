// lib/mockRestaurants.ts
import { Restaurant } from '@/types/restaurant';

const MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: '1',
    name: 'Pizza Palace',
    rating: 4.5,
    userRatingsTotal: 342,
    priceLevel: 2,
    cuisineTypes: ['Pizza', 'Italian'],
    address: '123 Main St, San Francisco, CA',
    distance: 0.8,
    location: { lat: 37.7749, lng: -122.4194 },
    photo: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800',
    isOpenNow: true,
    emoji: '🍕',
  },
  {
    id: '2',
    name: 'Sushi Haven',
    rating: 4.7,
    userRatingsTotal: 589,
    priceLevel: 3,
    cuisineTypes: ['Japanese', 'Sushi'],
    address: '456 Market St, San Francisco, CA',
    distance: 1.2,
    location: { lat: 37.7849, lng: -122.4094 },
    photo: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800',
    isOpenNow: true,
    emoji: '🍣',
  },
  {
    id: '3',
    name: 'Burger Barn',
    rating: 4.3,
    userRatingsTotal: 423,
    priceLevel: 2,
    cuisineTypes: ['American', 'Burgers'],
    address: '789 Mission St, San Francisco, CA',
    distance: 0.5,
    location: { lat: 37.7649, lng: -122.4294 },
    photo: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
    isOpenNow: true,
    emoji: '🍔',
  },
  {
    id: '4',
    name: 'Taco Fiesta',
    rating: 4.6,
    userRatingsTotal: 712,
    priceLevel: 1,
    cuisineTypes: ['Mexican', 'Tacos'],
    address: '321 Valencia St, San Francisco, CA',
    distance: 1.5,
    location: { lat: 37.7549, lng: -122.4194 },
    photo: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800',
    isOpenNow: true,
    emoji: '🌮',
  },
  {
    id: '5',
    name: 'Thai Orchid',
    rating: 4.4,
    userRatingsTotal: 267,
    priceLevel: 2,
    cuisineTypes: ['Thai', 'Asian'],
    address: '555 Folsom St, San Francisco, CA',
    distance: 2.1,
    location: { lat: 37.7889, lng: -122.4194 },
    photo: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800',
    isOpenNow: true,
    emoji: '🍜',
  },
  {
    id: '6',
    name: 'La Trattoria',
    rating: 4.8,
    userRatingsTotal: 891,
    priceLevel: 3,
    cuisineTypes: ['Italian', 'Mediterranean'],
    address: '234 Columbus Ave, San Francisco, CA',
    distance: 1.8,
    location: { lat: 37.7949, lng: -122.4094 },
    photo: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800',
    isOpenNow: false,
    emoji: '🍝',
  },
  {
    id: '7',
    name: 'Golden Dragon',
    rating: 4.2,
    userRatingsTotal: 534,
    priceLevel: 2,
    cuisineTypes: ['Chinese', 'Asian'],
    address: '678 Grant Ave, San Francisco, CA',
    distance: 1.4,
    location: { lat: 37.7949, lng: -122.4294 },
    photo: 'https://images.unsplash.com/photo-1526318472351-c75fcf070305?w=800',
    isOpenNow: true,
    emoji: '🥡',
  },
  {
    id: '8',
    name: 'BBQ Shack',
    rating: 4.5,
    userRatingsTotal: 389,
    priceLevel: 2,
    cuisineTypes: ['BBQ', 'American'],
    address: '890 Howard St, San Francisco, CA',
    distance: 0.9,
    location: { lat: 37.7749, lng: -122.4094 },
    photo: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=800',
    isOpenNow: true,
    emoji: '🍖',
  },
  {
    id: '9',
    name: 'Curry House',
    rating: 4.4,
    userRatingsTotal: 456,
    priceLevel: 2,
    cuisineTypes: ['Indian', 'Asian'],
    address: '432 Valencia St, San Francisco, CA',
    distance: 1.7,
    location: { lat: 37.7649, lng: -122.4094 },
    photo: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800',
    isOpenNow: true,
    emoji: '🍛',
  },
  {
    id: '10',
    name: 'Pho Corner',
    rating: 4.3,
    userRatingsTotal: 298,
    priceLevel: 1,
    cuisineTypes: ['Vietnamese', 'Asian'],
    address: '567 Larkin St, San Francisco, CA',
    distance: 2.3,
    location: { lat: 37.7849, lng: -122.4294 },
    photo: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800',
    isOpenNow: true,
    emoji: '🍲',
  },
  {
    id: '11',
    name: 'Mediterranean Delight',
    rating: 4.6,
    userRatingsTotal: 623,
    priceLevel: 3,
    cuisineTypes: ['Mediterranean', 'Greek'],
    address: '789 Geary St, San Francisco, CA',
    distance: 1.9,
    location: { lat: 37.7849, lng: -122.4394 },
    photo: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800',
    isOpenNow: true,
    emoji: '🥙',
  },
  {
    id: '12',
    name: 'Sweet Treats Bakery',
    rating: 4.7,
    userRatingsTotal: 445,
    priceLevel: 2,
    cuisineTypes: ['Bakery', 'Desserts'],
    address: '321 Hayes St, San Francisco, CA',
    distance: 1.1,
    location: { lat: 37.7749, lng: -122.4294 },
    photo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800',
    isOpenNow: true,
    emoji: '🥐',
  },
];

/**
 * Get mock restaurants with optional count limit
 * @param count Number of restaurants to return (default: 8-12 random)
 * @returns Array of Restaurant objects
 */
export function getMockRestaurants(count?: number): Restaurant[] {
  // Shuffle array
  const shuffled = [...MOCK_RESTAURANTS].sort(() => Math.random() - 0.5);

  // Return requested count or random 8-12 restaurants
  const finalCount = count || Math.floor(Math.random() * 5) + 8; // 8-12
  return shuffled.slice(0, Math.min(finalCount, MOCK_RESTAURANTS.length));
}

/**
 * Get a single restaurant by ID
 */
export function getRestaurantById(id: string): Restaurant | undefined {
  return MOCK_RESTAURANTS.find((r) => r.id === id);
}
