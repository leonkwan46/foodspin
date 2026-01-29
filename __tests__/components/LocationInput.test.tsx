/**
 * LocationInput Component Tests
 * Comprehensive test suite for manual location entry with Google Places Autocomplete
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LocationInput from '@/components/LocationInput';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, className, ...props }: React.ComponentProps<'div'>) => (
      <div className={className} {...props}>{children}</div>
    ),
  },
}));

// Mock Google Maps loader
const mockAutocompleteService = {
  getPlacePredictions: vi.fn(),
};

const mockGeocoder = {
  geocode: vi.fn(),
};

vi.mock('@/lib/utils/google-maps-loader', () => ({
  loadGoogleMaps: vi.fn(() => Promise.resolve()),
}));

// Setup global google object
beforeEach(() => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (global as any).google = {
    maps: {
      places: {
        AutocompleteService: vi.fn(() => mockAutocompleteService),
        PlacesServiceStatus: {
          OK: 'OK',
          ZERO_RESULTS: 'ZERO_RESULTS',
          ERROR: 'ERROR',
        },
      },
      Geocoder: vi.fn(() => mockGeocoder),
      GeocoderStatus: {
        OK: 'OK',
        ERROR: 'ERROR',
      },
    },
  };

  // Mock sessionStorage
  const sessionStorageMock = (() => {
    let store: Record<string, string> = {};
    return {
      getItem: (key: string) => store[key] || null,
      setItem: (key: string, value: string) => { store[key] = value; },
      removeItem: (key: string) => { delete store[key]; },
      clear: () => { store = {}; },
    };
  })();
  Object.defineProperty(window, 'sessionStorage', { value: sessionStorageMock });

  // Mock scrollIntoView (not available in jsdom)
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
});

describe('LocationInput', () => {
  const mockOnLocationSelect = vi.fn();
  const mockOnUseMyLocation = vi.fn();

  describe('Rendering', () => {
    it('should render location input field', () => {
      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'text');
    });

    it('should render "Use My Location" button when showUseMyLocation is true', () => {
      render(
        <LocationInput
          onLocationSelect={mockOnLocationSelect}
          onUseMyLocation={mockOnUseMyLocation}
          showUseMyLocation={true}
        />
      );

      expect(screen.getByText('Use My Location')).toBeInTheDocument();
    });

    it('should not render "Use My Location" button when showUseMyLocation is false', () => {
      render(
        <LocationInput
          onLocationSelect={mockOnLocationSelect}
          showUseMyLocation={false}
        />
      );

      expect(screen.queryByText('Use My Location')).not.toBeInTheDocument();
    });

    it('should render input with proper placeholder', () => {
      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByPlaceholderText(/e.g., San Francisco, CA or 123 Main St/i);
      expect(input).toBeInTheDocument();
    });

    it('should render label for input field', () => {
      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      expect(screen.getByText(/📍 Enter your location/)).toBeInTheDocument();
    });
  });

  describe('Input Interactions', () => {
    it('should update input value when user types', async () => {
      const user = userEvent.setup();
      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i) as HTMLInputElement;
      await user.type(input, 'London');

      expect(input.value).toBe('London');
    });

    it('should show loading spinner when isLoading is true', async () => {
      const user = userEvent.setup();

      // Mock successful geocoding that triggers loading
      mockGeocoder.geocode.mockImplementation((request, callback) => {
        setTimeout(() => {
          callback([{
            geometry: {
              location: {
                lat: () => 51.5074,
                lng: () => -0.1278,
              },
            },
          }], 'OK');
        }, 100);
      });

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
          structured_formatting: {
            main_text: 'London',
            secondary_text: 'UK',
          },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByText('London')).toBeInTheDocument();
      });

      // Click suggestion to trigger loading
      const suggestion = screen.getByText('London');
      fireEvent.click(suggestion);

      // Loading spinner should appear
      await waitFor(() => {
        const spinner = document.querySelector('.animate-spin');
        expect(spinner).toBeInTheDocument();
      });
    });

    it('should disable input when isLoading is true', async () => {
      const user = userEvent.setup();

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        // Delay callback to keep loading state
        setTimeout(() => {
          callback([{
            geometry: {
              location: {
                lat: () => 51.5074,
                lng: () => -0.1278,
              },
            },
          }], 'OK');
        }, 100);
      });

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i) as HTMLInputElement;
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByText('London, UK')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('London, UK'));

      await waitFor(() => {
        expect(input).toBeDisabled();
      });
    });

    it('should clear input when cleared by user', async () => {
      const user = userEvent.setup();
      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i) as HTMLInputElement;
      await user.type(input, 'London');
      expect(input.value).toBe('London');

      await user.clear(input);
      expect(input.value).toBe('');
    });
  });

  describe('Autocomplete Functionality', () => {
    it('should show suggestions dropdown when user types', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
          structured_formatting: {
            main_text: 'London',
            secondary_text: 'UK',
          },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument();
      });
    });

    it('should fetch predictions from Google Places Autocomplete', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(mockAutocompleteService.getPlacePredictions).toHaveBeenCalled();
      });
    });

    it('should display suggestion results in dropdown', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([
          {
            place_id: '1',
            description: 'London, UK',
            structured_formatting: { main_text: 'London', secondary_text: 'UK' },
          },
          {
            place_id: '2',
            description: 'Paris, France',
            structured_formatting: { main_text: 'Paris', secondary_text: 'France' },
          },
        ], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'Lo');

      await waitFor(() => {
        expect(screen.getByText('London')).toBeInTheDocument();
        expect(screen.getByText('Paris')).toBeInTheDocument();
      });
    });

    it('should highlight suggestion on mouse hover', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
          structured_formatting: { main_text: 'London', secondary_text: 'UK' },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByText('London')).toBeInTheDocument();
      });

      const suggestion = screen.getByRole('option');
      fireEvent.mouseEnter(suggestion);

      expect(suggestion).toHaveAttribute('aria-selected', 'true');
    });

    it('should handle keyboard navigation (up/down arrows)', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([
          { place_id: '1', description: 'London, UK', structured_formatting: { main_text: 'London', secondary_text: 'UK' } },
          { place_id: '2', description: 'Paris, France', structured_formatting: { main_text: 'Paris', secondary_text: 'France' } },
        ], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'Lo');

      await waitFor(() => {
        expect(screen.getByText('London')).toBeInTheDocument();
      });

      // Press down arrow
      fireEvent.keyDown(input, { key: 'ArrowDown' });

      const options = screen.getAllByRole('option');
      expect(options[0]).toHaveAttribute('aria-selected', 'true');

      // Press down arrow again
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      expect(options[1]).toHaveAttribute('aria-selected', 'true');

      // Press up arrow
      fireEvent.keyDown(input, { key: 'ArrowUp' });
      expect(options[0]).toHaveAttribute('aria-selected', 'true');
    });

    it('should select suggestion on Enter key', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
          structured_formatting: { main_text: 'London', secondary_text: 'UK' },
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([{
          geometry: {
            location: {
              lat: () => 51.5074,
              lng: () => -0.1278,
            },
          },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByText('London')).toBeInTheDocument();
      });

      // Navigate down to first item
      fireEvent.keyDown(input, { key: 'ArrowDown' });

      // Press Enter
      fireEvent.keyDown(input, { key: 'Enter' });

      await waitFor(() => {
        expect(mockOnLocationSelect).toHaveBeenCalledWith(
          51.5074,
          -0.1278,
          'London, UK'
        );
      });
    });

    it('should select suggestion on click', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
          structured_formatting: { main_text: 'London', secondary_text: 'UK' },
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([{
          geometry: {
            location: {
              lat: () => 51.5074,
              lng: () => -0.1278,
            },
          },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByText('London')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('London'));

      await waitFor(() => {
        expect(mockOnLocationSelect).toHaveBeenCalledWith(
          51.5074,
          -0.1278,
          'London, UK'
        );
      });
    });

    it('should close dropdown on Escape key', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument();
      });

      fireEvent.keyDown(input, { key: 'Escape' });

      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      });
    });
  });

  describe('Location Selection', () => {
    it('should call onLocationSelect with lat, lng, and address when suggestion selected', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([{
          geometry: {
            location: {
              lat: () => 51.5074,
              lng: () => -0.1278,
            },
          },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByText('London, UK')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('London, UK'));

      await waitFor(() => {
        expect(mockOnLocationSelect).toHaveBeenCalledWith(51.5074, -0.1278, 'London, UK');
      });
    });

    it('should geocode place_id to get coordinates', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-place-id',
          description: 'Test Location',
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([{
          geometry: {
            location: {
              lat: () => 40.7128,
              lng: () => -74.0060,
            },
          },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'Test');

      await waitFor(() => {
        expect(screen.getByText('Test Location')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Test Location'));

      await waitFor(() => {
        expect(mockGeocoder.geocode).toHaveBeenCalledWith(
          { placeId: 'test-place-id' },
          expect.any(Function)
        );
      });
    });

    it('should save location to sessionStorage on selection', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([{
          geometry: {
            location: {
              lat: () => 51.5074,
              lng: () => -0.1278,
            },
          },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByText('London, UK')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('London, UK'));

      await waitFor(() => {
        const stored = sessionStorage.getItem('foodspin_manual_location');
        expect(stored).toBeTruthy();

        const parsed = JSON.parse(stored!);
        expect(parsed.lat).toBe(51.5074);
        expect(parsed.lng).toBe(-0.1278);
        expect(parsed.address).toBe('London, UK');
      });
    });

    it('should update input value to selected address', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([{
          geometry: {
            location: {
              lat: () => 51.5074,
              lng: () => -0.1278,
            },
          },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i) as HTMLInputElement;
      await user.type(input, 'Lo');

      await waitFor(() => {
        expect(screen.getByText('London, UK')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('London, UK'));

      await waitFor(() => {
        expect(input.value).toBe('London, UK');
      });
    });

    it('should close suggestions dropdown after selection', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([{
          geometry: {
            location: {
              lat: () => 51.5074,
              lng: () => -0.1278,
            },
          },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('London, UK'));

      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      });
    });
  });

  describe('Use My Location Button', () => {
    it('should call onUseMyLocation when clicked', () => {
      render(
        <LocationInput
          onLocationSelect={mockOnLocationSelect}
          onUseMyLocation={mockOnUseMyLocation}
          showUseMyLocation={true}
        />
      );

      const button = screen.getByText('Use My Location');
      fireEvent.click(button);

      expect(mockOnUseMyLocation).toHaveBeenCalledTimes(1);
    });

    it('should have proper styling and icon', () => {
      render(
        <LocationInput
          onLocationSelect={mockOnLocationSelect}
          onUseMyLocation={mockOnUseMyLocation}
          showUseMyLocation={true}
        />
      );

      const button = screen.getByText('Use My Location');
      expect(button.tagName).toBe('BUTTON');

      // Check for SVG icon
      const svg = button.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('should be keyboard accessible', () => {
      render(
        <LocationInput
          onLocationSelect={mockOnLocationSelect}
          onUseMyLocation={mockOnUseMyLocation}
          showUseMyLocation={true}
        />
      );

      const button = screen.getByText('Use My Location');
      button.focus();

      expect(document.activeElement).toBe(button);
    });
  });

  describe('Error Handling', () => {
    it('should display error message when geocoding fails', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'Invalid Location',
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([], 'ERROR');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'Invalid');

      await waitFor(() => {
        expect(screen.getByText('Invalid Location')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Invalid Location'));

      await waitFor(() => {
        expect(screen.getByText(/unable to find that location/i)).toBeInTheDocument();
      });
    });

    it('should display error message when location not found', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'Unknown Place',
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback(null, 'ZERO_RESULTS');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'Unknown');

      await waitFor(() => {
        expect(screen.getByText('Unknown Place')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Unknown Place'));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper aria-labels for input', () => {
      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      expect(input).toHaveAttribute('aria-label', 'Enter your location');
      expect(input).toHaveAttribute('aria-autocomplete', 'list');
      expect(input).toHaveAttribute('aria-controls', 'location-suggestions');
    });

    it('should have aria-describedby for error messages', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'Test',
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([], 'ERROR');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'Test');

      await waitFor(() => {
        expect(screen.getByText('Test')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Test'));

      await waitFor(() => {
        expect(input).toHaveAttribute('aria-describedby', 'location-error');
      });
    });

    it('should have role="listbox" for suggestions', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        const listbox = screen.getByRole('listbox');
        expect(listbox).toBeInTheDocument();
        expect(listbox).toHaveAttribute('id', 'location-suggestions');
      });
    });

    it('should have role="option" for each suggestion', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([
          { place_id: '1', description: 'London, UK' },
          { place_id: '2', description: 'Paris, France' },
        ], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'Lo');

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        expect(options).toHaveLength(2);
        options.forEach(option => {
          expect(option).toHaveAttribute('aria-selected');
        });
      });
    });

    it('should have aria-selected for highlighted suggestion', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByRole('option')).toBeInTheDocument();
      });

      // Navigate to first suggestion
      fireEvent.keyDown(input, { key: 'ArrowDown' });

      const option = screen.getByRole('option');
      expect(option).toHaveAttribute('aria-selected', 'true');
    });

    it('should announce changes to screen readers', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'Test',
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([], 'ERROR');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'Test');

      await waitFor(() => {
        expect(screen.getByText('Test')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Test'));

      await waitFor(() => {
        const alert = screen.getByRole('alert');
        expect(alert).toBeInTheDocument();
      });
    });
  });

  describe('Keyboard Navigation', () => {
    it('should navigate suggestions with arrow keys', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([
          { place_id: '1', description: 'London, UK', structured_formatting: { main_text: 'London', secondary_text: 'UK' } },
          { place_id: '2', description: 'Paris, France', structured_formatting: { main_text: 'Paris', secondary_text: 'France' } },
          { place_id: '3', description: 'Berlin, Germany', structured_formatting: { main_text: 'Berlin', secondary_text: 'Germany' } },
        ], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'City');

      await waitFor(() => {
        expect(screen.getByText('London')).toBeInTheDocument();
      });

      const options = screen.getAllByRole('option');

      // Down arrow - select first
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      expect(options[0]).toHaveAttribute('aria-selected', 'true');

      // Down arrow - select second
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      expect(options[1]).toHaveAttribute('aria-selected', 'true');

      // Up arrow - back to first
      fireEvent.keyDown(input, { key: 'ArrowUp' });
      expect(options[0]).toHaveAttribute('aria-selected', 'true');

      // Up arrow - deselect
      fireEvent.keyDown(input, { key: 'ArrowUp' });
      expect(options[0]).toHaveAttribute('aria-selected', 'false');
    });

    it('should select highlighted suggestion with Enter', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
        }], 'OK');
      });

      mockGeocoder.geocode.mockImplementation((request, callback) => {
        callback([{
          geometry: {
            location: {
              lat: () => 51.5074,
              lng: () => -0.1278,
            },
          },
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByText('London, UK')).toBeInTheDocument();
      });

      fireEvent.keyDown(input, { key: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'Enter' });

      await waitFor(() => {
        expect(mockOnLocationSelect).toHaveBeenCalled();
      });
    });

    it('should close dropdown with Escape', async () => {
      const user = userEvent.setup();

      mockAutocompleteService.getPlacePredictions.mockImplementation((request, callback) => {
        callback([{
          place_id: 'test-123',
          description: 'London, UK',
        }], 'OK');
      });

      render(<LocationInput onLocationSelect={mockOnLocationSelect} />);

      const input = screen.getByLabelText(/enter your location/i);
      await user.type(input, 'London');

      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument();
      });

      fireEvent.keyDown(input, { key: 'Escape' });

      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      });
    });
  });
});
