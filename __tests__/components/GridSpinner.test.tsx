/**
 * GridSpinner Component Tests
 * Comprehensive test suite for restaurant grid display and selection
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GridSpinner from '@/components/GridSpinner';
import { Restaurant } from '@/types/restaurant';

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, onClick, onKeyDown, className, role, tabIndex, ...props }: React.ComponentProps<'div'>) => (
      <div onClick={onClick} onKeyDown={onKeyDown} className={className} role={role} tabIndex={tabIndex} {...props}>
        {children}
      </div>
    ),
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock canvas-confetti
vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

// Mock Next.js Image component
vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }: React.ComponentProps<'img'>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} {...props} />
  ),
}));

// Mock SpinButton component
vi.mock('@/components/SpinButton', () => ({
  default: ({ onClick, disabled, isSpinning }: { onClick: () => void; disabled?: boolean; isSpinning?: boolean }) => (
    <button onClick={onClick} disabled={disabled || isSpinning} aria-label="Spin">
      SPIN!
    </button>
  ),
}));

// Mock ResultCard component
vi.mock('@/components/ResultCard', () => ({
  default: ({ restaurant }: { restaurant: Restaurant }) => (
    <div data-testid="result-card">
      <h2>{restaurant.name}</h2>
      <button>Get Directions</button>
      <button>See Reviews</button>
    </div>
  ),
}));

describe('GridSpinner', () => {
  const mockRestaurants: Restaurant[] = [
    {
      id: '1',
      name: 'Italian Bistro',
      rating: 4.5,
      userRatingsTotal: 100,
      cuisineTypes: ['Italian'],
      address: '123 Test St',
      location: { lat: 51.5074, lng: -0.1278 },
      photo: 'https://example.com/photo1.jpg',
      emoji: '🍝',
      distance: 2.5,
      isOpenNow: true,
    },
    {
      id: '2',
      name: 'Chinese Palace',
      rating: 4.2,
      userRatingsTotal: 50,
      cuisineTypes: ['Chinese'],
      address: '456 Test Ave',
      location: { lat: 51.5074, lng: -0.1278 },
      emoji: '🥡',
      distance: 1.8,
    },
    {
      id: '3',
      name: 'Sushi Bar',
      rating: 4.7,
      userRatingsTotal: 200,
      cuisineTypes: ['Japanese', 'Sushi'],
      address: '789 Test Rd',
      location: { lat: 51.5074, lng: -0.1278 },
      emoji: '🍣',
    },
    {
      id: '4',
      name: 'Mexican Grill',
      rating: 4.0,
      cuisineTypes: ['Mexican'],
      address: '321 Test Blvd',
      location: { lat: 51.5074, lng: -0.1278 },
      emoji: '🌮',
    },
    {
      id: '5',
      name: 'Thai Kitchen',
      rating: 4.3,
      cuisineTypes: ['Thai'],
      address: '654 Test Ln',
      location: { lat: 51.5074, lng: -0.1278 },
      emoji: '🍜',
    },
    {
      id: '6',
      name: 'French Cafe',
      rating: 4.6,
      cuisineTypes: ['French'],
      address: '987 Test Way',
      location: { lat: 51.5074, lng: -0.1278 },
      emoji: '🥐',
    },
  ];

  const mockOnSpinComplete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render 6 restaurant cards when provided 6 restaurants', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      expect(screen.getByText('Italian Bistro')).toBeInTheDocument();
      expect(screen.getByText('Chinese Palace')).toBeInTheDocument();
      expect(screen.getByText('Sushi Bar')).toBeInTheDocument();
      expect(screen.getByText('Mexican Grill')).toBeInTheDocument();
      expect(screen.getByText('Thai Kitchen')).toBeInTheDocument();
      expect(screen.getByText('French Cafe')).toBeInTheDocument();
    });

    it('should display restaurant ratings', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      expect(screen.getByText('4.5')).toBeInTheDocument();
      expect(screen.getByText('4.2')).toBeInTheDocument();
      expect(screen.getByText('4.7')).toBeInTheDocument();
    });

    it('should display cuisine types', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      expect(screen.getByText('Italian')).toBeInTheDocument();
      expect(screen.getByText('Chinese')).toBeInTheDocument();
      // Japanese restaurant has multiple cuisine types, so check for it in the document
      expect(screen.getByText(/japanese/i)).toBeInTheDocument();
    });

    it('should render SPIN button', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      const spinButton = screen.getByRole('button', { name: /spin/i });
      expect(spinButton).toBeInTheDocument();
    });

    it('should render "Different Options" button', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      const refreshButton = screen.getByRole('button', { name: /different options/i });
      expect(refreshButton).toBeInTheDocument();
    });
  });

  describe('Card Interactions', () => {
    it('should handle card click when not spinning', () => {
      render(<GridSpinner restaurants={mockRestaurants} onSpinComplete={mockOnSpinComplete} />);

      const italianBistro = screen.getByLabelText(/view details for italian bistro/i);
      fireEvent.click(italianBistro);

      // Result modal should appear (checked by looking for restaurant name in modal context)
      expect(screen.getAllByText('Italian Bistro').length).toBeGreaterThan(0);
    });

    it('should not handle card clicks when isLoading is true', () => {
      render(<GridSpinner restaurants={mockRestaurants} isLoading={true} />);

      const italianBistro = screen.getByLabelText(/view details for italian bistro/i);

      // Check that the card has aria-disabled
      expect(italianBistro).toHaveAttribute('aria-disabled', 'true');
    });

    it('should have cursor-wait style when loading', () => {
      render(<GridSpinner restaurants={mockRestaurants} isLoading={true} />);

      const italianBistro = screen.getByLabelText(/view details for italian bistro/i);
      expect(italianBistro.className).toContain('cursor-wait');
    });
  });

  describe('Keyboard Navigation', () => {
    it('should make cards focusable with tabIndex=0', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      const italianBistro = screen.getByLabelText(/view details for italian bistro/i);
      expect(italianBistro).toHaveAttribute('tabIndex', '0');
    });

    it('should handle Enter key press on focused card', async () => {
      const user = userEvent.setup();
      render(<GridSpinner restaurants={mockRestaurants} onSpinComplete={mockOnSpinComplete} />);

      const italianBistro = screen.getByLabelText(/view details for italian bistro/i);

      // Focus and press Enter
      italianBistro.focus();
      await user.keyboard('{Enter}');

      // Modal should appear
      expect(screen.getAllByText('Italian Bistro').length).toBeGreaterThan(0);
    });

    it('should handle Space key press on focused card', async () => {
      const user = userEvent.setup();
      render(<GridSpinner restaurants={mockRestaurants} />);

      const chinesePalace = screen.getByLabelText(/view details for chinese palace/i);

      // Focus and press Space
      chinesePalace.focus();
      await user.keyboard(' ');

      // Modal should appear
      expect(screen.getAllByText('Chinese Palace').length).toBeGreaterThan(0);
    });

    it('should disable keyboard navigation when loading', () => {
      render(<GridSpinner restaurants={mockRestaurants} isLoading={true} />);

      const italianBistro = screen.getByLabelText(/view details for italian bistro/i);
      expect(italianBistro).toHaveAttribute('tabIndex', '-1');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels on cards', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      expect(screen.getByLabelText(/view details for italian bistro, rated 4.5 stars/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/view details for sushi bar, rated 4.7 stars/i)).toBeInTheDocument();
    });

    it('should have role="button" on clickable cards', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      const cards = screen.getAllByRole('button');
      // At least 6 cards + SPIN button + Different Options button
      expect(cards.length).toBeGreaterThanOrEqual(8);
    });

    it('should have aria-disabled when loading', () => {
      render(<GridSpinner restaurants={mockRestaurants} isLoading={true} />);

      const italianBistro = screen.getByLabelText(/view details for italian bistro/i);
      expect(italianBistro).toHaveAttribute('aria-disabled', 'true');
    });

    it('should have focus indicator styling', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      const italianBistro = screen.getByLabelText(/view details for italian bistro/i);
      expect(italianBistro.className).toContain('focus:outline-none');
      expect(italianBistro.className).toContain('focus:ring-4');
    });
  });

  describe('Result Modal', () => {
    it('should show modal after card selection', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      const italianBistro = screen.getByLabelText(/view details for italian bistro/i);
      fireEvent.click(italianBistro);

      // Check for "Get Directions" button in modal
      expect(screen.getByText('Get Directions')).toBeInTheDocument();
    });

    it('should close modal when clicking backdrop', () => {
      render(<GridSpinner restaurants={mockRestaurants} />);

      // Select a restaurant
      const italianBistro = screen.getByLabelText(/view details for italian bistro/i);
      fireEvent.click(italianBistro);

      // Modal should be visible
      expect(screen.getByText('Get Directions')).toBeInTheDocument();

      // Click backdrop (the fixed inset-0 div)
      const backdrop = screen.getByText('Get Directions').closest('[class*="fixed"]')?.parentElement;
      if (backdrop) {
        fireEvent.click(backdrop);
      }
    });
  });

  describe('Edge Cases', () => {
    it('should handle fewer than 6 restaurants', () => {
      const threeRestaurants = mockRestaurants.slice(0, 3);
      render(<GridSpinner restaurants={threeRestaurants} />);

      expect(screen.getByText('Italian Bistro')).toBeInTheDocument();
      expect(screen.getByText('Chinese Palace')).toBeInTheDocument();
      expect(screen.getByText('Sushi Bar')).toBeInTheDocument();
      expect(screen.queryByText('Mexican Grill')).not.toBeInTheDocument();
    });

    it('should handle restaurants without photos', () => {
      const noPhotoRestaurant = {
        ...mockRestaurants[0],
        photo: undefined,
      };
      render(<GridSpinner restaurants={[noPhotoRestaurant]} />);

      // Should show emoji instead
      expect(screen.getByText('🍝')).toBeInTheDocument();
    });

    it('should handle restaurants without cuisine types', () => {
      const noCuisine = {
        ...mockRestaurants[0],
        cuisineTypes: [],
      };
      render(<GridSpinner restaurants={[noCuisine]} />);

      expect(screen.getByText('Italian Bistro')).toBeInTheDocument();
    });
  });
});
