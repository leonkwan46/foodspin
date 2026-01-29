/**
 * ResultCard Component Tests
 * Comprehensive test suite for restaurant result modal
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ResultCard from '@/components/ResultCard';
import { Restaurant } from '@/types/restaurant';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, className, ...props }: React.ComponentProps<'div'>) => (
      <div className={className} {...props}>{children}</div>
    ),
    p: ({ children, className, ...props }: React.ComponentProps<'p'>) => (
      <p className={className} {...props}>{children}</p>
    ),
    a: ({ children, href, className, target, rel, ...props }: React.ComponentProps<'a'>) => (
      <a href={href} className={className} target={target} rel={rel} {...props}>{children}</a>
    ),
    span: ({ children, className, ...props }: React.ComponentProps<'span'>) => (
      <span className={className} {...props}>{children}</span>
    ),
  },
}));

// Mock Next.js Image component
vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }: React.ComponentProps<'img'>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} {...props} />
  ),
}));

describe('ResultCard', () => {
  const mockRestaurant: Restaurant = {
    id: 'test-123',
    name: 'Amazing Italian Restaurant',
    rating: 4.7,
    userRatingsTotal: 250,
    cuisineTypes: ['Italian', 'Mediterranean'],
    address: '123 Main Street, London, UK',
    location: { lat: 51.5074, lng: -0.1278 },
    photo: 'https://example.com/photo.jpg',
    emoji: '🍝',
    distance: 2.5,
    isOpenNow: true,
  };

  describe('Rendering', () => {
    it('should render restaurant name', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('Amazing Italian Restaurant')).toBeInTheDocument();
    });

    it('should render restaurant rating', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('4.7')).toBeInTheDocument();
    });

    it('should render user ratings total', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('(250)')).toBeInTheDocument();
    });

    it('should render cuisine types as badges', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('Italian')).toBeInTheDocument();
      expect(screen.getByText('Mediterranean')).toBeInTheDocument();
    });

    it('should render restaurant photo', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      const image = screen.getByAltText('Amazing Italian Restaurant');
      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute('src', 'https://example.com/photo.jpg');
    });

    it('should render emoji badge', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('🍝')).toBeInTheDocument();
    });

    it('should render address', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('123 Main Street, London, UK')).toBeInTheDocument();
    });

    it('should render distance if available', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('2.5km away')).toBeInTheDocument();
    });

    it('should render open status when isOpenNow is true', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('Open now')).toBeInTheDocument();
    });

    it('should render closed status when isOpenNow is false', () => {
      const closedRestaurant = { ...mockRestaurant, isOpenNow: false };
      render(<ResultCard restaurant={closedRestaurant} />);

      expect(screen.getByText('Closed')).toBeInTheDocument();
    });
  });

  describe('Action Buttons', () => {
    it('should render "Get Directions" button', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('Get Directions')).toBeInTheDocument();
    });

    it('should render "See Reviews" button', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('See Reviews')).toBeInTheDocument();
    });

    it('should have correct Google Maps directions URL', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      const directionsLink = screen.getByText('Get Directions').closest('a');
      expect(directionsLink).toHaveAttribute(
        'href',
        expect.stringContaining('https://www.google.com/maps/dir/?api=1')
      );
      expect(directionsLink).toHaveAttribute(
        'href',
        expect.stringContaining(encodeURIComponent('123 Main Street, London, UK'))
      );
    });

    it('should have correct Google Reviews URL with place_id', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      const reviewsLink = screen.getByText('See Reviews').closest('a');
      expect(reviewsLink).toHaveAttribute(
        'href',
        expect.stringContaining('https://www.google.com/maps/search/?api=1')
      );
      expect(reviewsLink).toHaveAttribute(
        'href',
        expect.stringContaining('query_place_id=test-123')
      );
    });

    it('should open links in new tab', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      const directionsLink = screen.getByText('Get Directions').closest('a');
      const reviewsLink = screen.getByText('See Reviews').closest('a');

      expect(directionsLink).toHaveAttribute('target', '_blank');
      expect(reviewsLink).toHaveAttribute('target', '_blank');
    });

    it('should have proper rel attribute for security', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      const directionsLink = screen.getByText('Get Directions').closest('a');
      const reviewsLink = screen.getByText('See Reviews').closest('a');

      expect(directionsLink).toHaveAttribute('rel', 'noopener noreferrer');
      expect(reviewsLink).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  describe('URL Generation', () => {
    it('should encode restaurant name properly in URLs', () => {
      const specialNameRestaurant = {
        ...mockRestaurant,
        name: "Joe's Café & Grill",
      };
      render(<ResultCard restaurant={specialNameRestaurant} />);

      const reviewsLink = screen.getByText('See Reviews').closest('a');
      expect(reviewsLink?.getAttribute('href')).toContain(
        encodeURIComponent("Joe's Café & Grill")
      );
    });

    it('should handle restaurants with special characters in name', () => {
      const specialCharsRestaurant = {
        ...mockRestaurant,
        name: 'Restaurant #1 (Best!)',
      };
      render(<ResultCard restaurant={specialCharsRestaurant} />);

      const reviewsLink = screen.getByText('See Reviews').closest('a');
      expect(reviewsLink?.getAttribute('href')).toBeTruthy();
    });

    it('should use place_id for reviews URL', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      const reviewsLink = screen.getByText('See Reviews').closest('a');
      expect(reviewsLink?.getAttribute('href')).toContain('query_place_id=test-123');
    });

    it('should use address for directions URL', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      const directionsLink = screen.getByText('Get Directions').closest('a');
      expect(directionsLink?.getAttribute('href')).toContain(
        encodeURIComponent('123 Main Street, London, UK')
      );
    });
  });

  describe('Missing Data Handling', () => {
    it('should handle missing photo gracefully', () => {
      const noPhotoRestaurant = {
        ...mockRestaurant,
        photo: undefined,
      };
      render(<ResultCard restaurant={noPhotoRestaurant} />);

      // Should still render the restaurant name and other details
      expect(screen.getByText('Amazing Italian Restaurant')).toBeInTheDocument();
      // When no photo, emoji badge is not shown (it's nested in photo conditional)
      expect(screen.queryByText('🍝')).not.toBeInTheDocument();
    });

    it('should handle missing cuisine types', () => {
      const noCuisineRestaurant = {
        ...mockRestaurant,
        cuisineTypes: undefined,
      };
      render(<ResultCard restaurant={noCuisineRestaurant} />);

      // Should still render other information
      expect(screen.getByText('Amazing Italian Restaurant')).toBeInTheDocument();
      expect(screen.getByText('4.7')).toBeInTheDocument();
    });

    it('should handle empty cuisine types array', () => {
      const emptyCuisineRestaurant = {
        ...mockRestaurant,
        cuisineTypes: [],
      };
      render(<ResultCard restaurant={emptyCuisineRestaurant} />);

      // Should not crash, and other content should render
      expect(screen.getByText('Amazing Italian Restaurant')).toBeInTheDocument();
    });

    it('should handle missing distance', () => {
      const noDistanceRestaurant = {
        ...mockRestaurant,
        distance: undefined,
      };
      render(<ResultCard restaurant={noDistanceRestaurant} />);

      // Should not show distance text
      expect(screen.queryByText(/km away/)).not.toBeInTheDocument();
      // But other content should still render
      expect(screen.getByText('Amazing Italian Restaurant')).toBeInTheDocument();
    });

    it('should handle undefined isOpenNow status', () => {
      const noStatusRestaurant = {
        ...mockRestaurant,
        isOpenNow: undefined,
      };
      render(<ResultCard restaurant={noStatusRestaurant} />);

      // Should not show open/closed status
      expect(screen.queryByText('Open now')).not.toBeInTheDocument();
      expect(screen.queryByText('Closed')).not.toBeInTheDocument();
    });

    it('should handle missing user ratings total', () => {
      const noRatingsRestaurant = {
        ...mockRestaurant,
        userRatingsTotal: undefined,
      };
      render(<ResultCard restaurant={noRatingsRestaurant} />);

      // Should still show rating
      expect(screen.getByText('4.7')).toBeInTheDocument();
      // But not the count
      expect(screen.queryByText(/\(\d+\)/)).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper alt text for images', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      const image = screen.getByAltText('Amazing Italian Restaurant');
      expect(image).toBeInTheDocument();
    });

    it('should have accessible button labels', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText('Get Directions')).toBeInTheDocument();
      expect(screen.getByText('See Reviews')).toBeInTheDocument();
    });

    it('should have proper link attributes for accessibility', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      const links = screen.getAllByRole('link');
      expect(links.length).toBeGreaterThanOrEqual(2);

      links.forEach(link => {
        expect(link).toHaveAttribute('href');
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      });
    });
  });

  describe('Visual Elements', () => {
    it('should display star emoji for rating', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      // Star emoji appears in multiple places (rating + See Reviews button)
      const starEmojis = screen.getAllByText('⭐');
      expect(starEmojis.length).toBeGreaterThanOrEqual(1);
    });

    it('should display location pin emoji for distance', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      // Pin emoji appears in multiple places (distance + Get Directions button)
      const pinEmojis = screen.getAllByText('📍');
      expect(pinEmojis.length).toBeGreaterThanOrEqual(1);
    });

    it('should render celebration message', () => {
      render(<ResultCard restaurant={mockRestaurant} />);

      expect(screen.getByText(/your next meal awaits at/i)).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long restaurant names', () => {
      const longNameRestaurant = {
        ...mockRestaurant,
        name: 'The Most Amazing and Extraordinarily Spectacular Italian Restaurant with a Very Long Name',
      };
      render(<ResultCard restaurant={longNameRestaurant} />);

      expect(screen.getByText(/The Most Amazing and Extraordinarily/)).toBeInTheDocument();
    });

    it('should handle very long addresses', () => {
      const longAddressRestaurant = {
        ...mockRestaurant,
        address: '123 Very Long Street Name, Apartment 456, Building 789, District XYZ, London, United Kingdom, Postal Code',
      };
      render(<ResultCard restaurant={longAddressRestaurant} />);

      expect(screen.getByText(/123 Very Long Street Name/)).toBeInTheDocument();
    });

    it('should handle zero rating', () => {
      const zeroRatingRestaurant = {
        ...mockRestaurant,
        rating: 0,
      };
      render(<ResultCard restaurant={zeroRatingRestaurant} />);

      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should handle maximum rating', () => {
      const maxRatingRestaurant = {
        ...mockRestaurant,
        rating: 5.0,
      };
      render(<ResultCard restaurant={maxRatingRestaurant} />);

      expect(screen.getByText('5')).toBeInTheDocument();
    });

    it('should handle single cuisine type', () => {
      const singleCuisineRestaurant = {
        ...mockRestaurant,
        cuisineTypes: ['Pizza'],
      };
      render(<ResultCard restaurant={singleCuisineRestaurant} />);

      expect(screen.getByText('Pizza')).toBeInTheDocument();
    });

    it('should handle many cuisine types', () => {
      const manyCuisinesRestaurant = {
        ...mockRestaurant,
        cuisineTypes: ['Italian', 'Mediterranean', 'Pizza', 'Pasta', 'Seafood'],
      };
      render(<ResultCard restaurant={manyCuisinesRestaurant} />);

      // Should show at least some cuisine types
      expect(screen.getByText('Italian')).toBeInTheDocument();
      expect(screen.getByText('Mediterranean')).toBeInTheDocument();
    });
  });
});
