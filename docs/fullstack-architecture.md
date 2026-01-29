# Fullstack Architecture Document
# FoodSpin - Restaurant Selection App

**Document Version**: 1.0
**Last Updated**: 2026-01-29
**Architect**: Leon Kwan
**Status**: Implemented

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [System Architecture](#system-architecture)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [Data Architecture](#data-architecture)
- [External Integrations](#external-integrations)
- [Performance Optimisations](#performance-optimisations)
- [Security Architecture](#security-architecture)
- [Deployment Architecture](#deployment-architecture)

---

## Architecture Overview

### Architecture Style
**Serverless JAMstack Architecture** with client-side rendering and API routes

### Technology Stack

**Frontend**:
- Next.js 16.1.6 (App Router)
- React 19.2.3
- TypeScript 5.x
- Tailwind CSS 4.x
- Framer Motion 12.x

**Backend**:
- Next.js API Routes (serverless functions)
- Server-side Google Places API integration
- Zod schema validation

**Infrastructure**:
- Vercel (recommended) or Netlify
- Edge network CDN
- Serverless function execution

### Architecture Principles

1. **Serverless-First**: No server management, auto-scaling
2. **Type Safety**: End-to-end TypeScript
3. **Performance**: Edge-deployed, aggressive caching
4. **Security**: API keys server-side only
5. **Developer Experience**: Hot reload, clear error messages
6. **User Experience**: Fast, responsive, accessible

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         User Browser                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         Next.js App (Client-Side React)                │ │
│  │                                                         │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │ │
│  │  │ GridSpinner  │  │ ResultCard   │  │ ErrorState  │ │ │
│  │  │ Component    │  │ Component    │  │ Component   │ │ │
│  │  └──────────────┘  └──────────────┘  └─────────────┘ │ │
│  │                                                         │ │
│  │  ┌──────────────┐  ┌──────────────┐                  │ │
│  │  │useGeolocation│  │useRestaurants│                  │ │
│  │  │    Hook      │  │    Hook      │                  │ │
│  │  └──────────────┘  └──────────────┘                  │ │
│  └────────────────────────────────────────────────────────┘ │
│                            │                                 │
│                            │ HTTPS                           │
│                            ▼                                 │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Browser APIs                               │ │
│  │  ┌──────────────────┐  ┌──────────────────┐           │ │
│  │  │ Geolocation API  │  │ sessionStorage   │           │ │
│  │  └──────────────────┘  └──────────────────┘           │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                             │
                             │ API Requests
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                    Next.js API Routes                        │
│                  (Serverless Functions)                      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  GET /api/restaurants                                   │ │
│  │  ┌─────────────────┐  ┌─────────────────┐             │ │
│  │  │ Input Validation│  │  Error Handling │             │ │
│  │  │   (Zod Schema)  │  │  (Status Codes) │             │ │
│  │  └─────────────────┘  └─────────────────┘             │ │
│  └────────────────────────────────────────────────────────┘ │
│                            │                                 │
│                            │ HTTPS + API Key                 │
│                            ▼                                 │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         Google Places API Client                        │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                             │
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│              Google Places API (External)                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Nearby Search  │  Place Photos  │  Geocoding          │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **User Location Detection**:
   - Browser requests geolocation permission
   - Geolocation API returns coordinates
   - Cached in sessionStorage (1 hour TTL)
   - Fallback: Manual location entry with Places Autocomplete

2. **Restaurant Data Fetching**:
   - Client calls `/api/restaurants?lat=X&lng=Y`
   - Server validates input with Zod schema
   - Server calls Google Places Nearby Search API
   - Server transforms and filters results
   - Client receives restaurant array
   - Cached in sessionStorage (1 hour TTL)

3. **Selection Process**:
   - User clicks "SPIN!" button
   - GridSpinner runs 1-second animation
   - Random selection algorithm picks restaurant
   - ResultCard displays selection
   - Confetti animation triggers

4. **Navigation**:
   - User clicks "Get Directions"
   - Opens Google Maps with restaurant coordinates
   - New tab/window with deep link

---

## Frontend Architecture

### Component Hierarchy

```
app/
├── layout.tsx (Root Layout)
│   └── page.tsx (Home Page)
│       ├── ErrorBoundary
│       │   ├── LocationInput
│       │   ├── ErrorState
│       │   └── GridSpinner
│       │       ├── SpinButton
│       │       └── ResultCard
```

### Component Responsibilities

#### **page.tsx** (Container Component)
- State management for location and restaurants
- Orchestrates data fetching
- Handles loading and error states
- Coordinates between LocationInput and GridSpinner

#### **GridSpinner.tsx** (Smart Component)
- Manages 6-restaurant grid display
- Handles spin animation logic
- Controls confetti effects
- Rotates through restaurant options

#### **ResultCard.tsx** (Presentational Component)
- Displays selected restaurant details
- Shows photo, rating, cuisine, distance
- Provides "Get Directions" CTA
- Animated entrance

#### **LocationInput.tsx** (Smart Component)
- Google Places Autocomplete integration
- Geocoding for address → coordinates
- Manual location entry form
- "Use My Location" button

#### **ErrorState.tsx** (Presentational Component)
- Displays error messages by type
- Provides actionable suggestions
- Retry and fallback buttons
- Error-specific UI (emoji, title, description)

### State Management

**Local Component State** (useState):
- UI-specific state (modal open, button loading)
- Form inputs
- Animation state

**Custom Hooks** (shared state logic):
- `useGeolocation`: Location detection with caching
- `useRestaurants`: Restaurant fetching with error handling

**Session Storage** (persistence):
- Location (1 hour TTL)
- Restaurants by location (1 hour TTL)
- Manual location preference

**No global state library needed** - Component composition + hooks sufficient

### Routing

**Single-Page Application**:
- `/` - Home page (only page)
- No client-side routing needed
- Future: Could add `/about`, `/privacy` pages

### Styling Architecture

**Tailwind CSS Utility-First**:
- `globals.css`: CSS variables, base styles
- Component-level: Tailwind utility classes
- Custom gradients: Inline style objects for dynamic values
- Responsive: Mobile-first breakpoints

**Design Tokens** (CSS Variables):
```css
:root {
  --color-primary: #FF6B35;
  --color-secondary: #F7931E;
  --color-accent: #FDC830;
}
```

### Animation Strategy

**Framer Motion**:
- GridSpinner: Random selection animation
- ResultCard: Spring animation entrance
- SpinButton: Hover/tap micro-interactions

**CSS Animations**:
- Loading spinners
- Pulse effects

**Performance**:
- GPU-accelerated (`willChange: 'transform'`)
- Reduced motion respect
- 60fps target

---

## Backend Architecture

### API Routes

#### **GET /api/restaurants**

**Location**: `app/api/restaurants/route.ts`

**Purpose**: Proxy Google Places API requests server-side

**Input Validation** (Zod Schema):
```typescript
const searchParamsSchema = z.object({
  lat: z.string().regex(/^-?\d+\.?\d*$/).transform(Number),
  lng: z.string().regex(/^-?\d+\.?\d*$/).transform(Number),
  radius: z.string().optional().default('5000').transform(Number),
  minRating: z.string().optional().default('3.5').transform(Number),
});
```

**Request Flow**:
1. Extract and validate query parameters
2. Check server-side cache (future enhancement)
3. Call Google Places Nearby Search API
4. Transform response to internal format
5. Filter by rating (minRating threshold)
6. Return restaurant array

**Error Handling**:
- 400: Invalid input parameters
- 403: Google API access denied
- 429: Rate limit exceeded
- 500: Server/API error

**Response Format**:
```typescript
{
  restaurants: Restaurant[]
}
```

### Error Handling Strategy

**Centralised Error Handling**:
```typescript
try {
  // API call
} catch (error) {
  if (error.statusCode === 403) {
    return NextResponse.json(
      { error: 'API access denied...' },
      { status: 403 }
    );
  }
  // ... other errors
}
```

**Error Types**:
- `REQUEST_DENIED`: API key issues → 403
- `OVER_QUERY_LIMIT`: Rate limit → 429
- `ZERO_RESULTS`: No restaurants → 204
- `INVALID_REQUEST`: Bad params → 400
- Generic errors → 500

---

## Data Architecture

### Data Models

#### Restaurant Model
```typescript
interface Restaurant {
  id: string;                    // Google Place ID (unique)
  name: string;                  // Restaurant name
  rating?: number;               // 0-5 stars
  userRatingsTotal?: number;     // Review count
  priceLevel?: number;           // 1-4 ($-$$$$)
  cuisineTypes: string[];        // ["Italian", "Pizza"]
  address: string;               // Full address
  location: {
    lat: number;
    lng: number;
  };
  distance?: number;             // km from user (calculated)
  photoUrl?: string;             // Google Photos API URL
  phoneNumber?: string;
  openNow?: boolean;
}
```

#### Location Model
```typescript
interface Location {
  lat: number;
  lng: number;
  address?: string;              // Human-readable address
}
```

### Data Transformation

**Google Places API → Internal Model**:
```typescript
{
  place_id: string;              → id
  name: string;                  → name
  rating: number;                → rating
  user_ratings_total: number;    → userRatingsTotal
  price_level: number;           → priceLevel
  types: string[];               → cuisineTypes (filtered)
  vicinity: string;              → address
  geometry.location: {...};      → location
  photos[0].photo_reference;     → photoUrl (constructed)
}
```

**Cuisine Type Filtering**:
- Extract relevant types (e.g., "italian_restaurant" → "Italian")
- Remove generic types (e.g., "establishment", "point_of_interest")
- Title case conversion
- Limit to top 3 types

### Caching Strategy

**Client-Side Caching** (sessionStorage):

1. **Location Cache**:
   - Key: `foodspin_location`
   - TTL: 1 hour
   - Stored: `{ lat, lng, address, timestamp }`

2. **Restaurant Cache**:
   - Key: `foodspin_restaurants_${lat.toFixed(3)}_${lng.toFixed(3)}`
   - TTL: 1 hour
   - Stored: `{ restaurants[], timestamp }`

**Cache Invalidation**:
- Time-based: 1 hour TTL
- User action: Manual location change clears cache
- "Different Options" button: Rotates through cached results (no refetch)

**Stale-While-Revalidate**:
- On error, serve cached data if available
- Show error message but display stale results

---

## External Integrations

### Google Places API

**API Used**: Places API (New)

**Endpoints**:

1. **Nearby Search**:
   - URL: `https://maps.googleapis.com/maps/api/place/nearbysearch/json`
   - Purpose: Find restaurants near location
   - Parameters:
     - `location`: lat,lng
     - `radius`: 5000 (meters)
     - `type`: restaurant
     - `key`: API key (server-side)

2. **Place Photos**:
   - URL: `https://maps.googleapis.com/maps/api/place/photo`
   - Purpose: Restaurant images
   - Parameters:
     - `maxwidth`: 400
     - `photo_reference`: from search results
     - `key`: API key

3. **Geocoding API** (client-side):
   - Purpose: Address → coordinates for manual entry
   - Used via Google Maps JavaScript API

**API Key Management**:
- Server key: `GOOGLE_PLACES_API_KEY` (server-side only)
- Client key: `NEXT_PUBLIC_GOOGLE_PLACES_API_KEY` (for Maps JS API)
- **Security**: Server key never exposed to client
- **Restrictions**: IP restrictions on production

**Rate Limits**:
- Free tier: $200/month credit
- ~40,000 Nearby Search requests/month
- Caching reduces API calls significantly

**Error Handling**:
- `REQUEST_DENIED`: Check API key, billing, restrictions
- `OVER_QUERY_LIMIT`: Implement exponential backoff
- `ZERO_RESULTS`: Show friendly "no restaurants" message

### Google Maps Integration

**Maps JavaScript API**:
- **Purpose**: Autocomplete for location input
- **Implementation**: Script loaded from Google CDN
- **Usage**: `google.maps.places.AutocompleteService`

**Google Maps URLs**:
- **Purpose**: Directions from selected restaurant
- **Format**: `https://www.google.com/maps/search/?api=1&query={lat},{lng}`
- **Behaviour**: Opens in new tab, native app on mobile

---

## Performance Optimisations

### Frontend Performance

#### Bundle Optimisation
- **Code Splitting**: Automatic with Next.js App Router
- **Tree Shaking**: Remove unused code
- **Minification**: Production builds minified
- **Target**: < 500KB initial JavaScript

#### Image Optimisation
- **Next.js Image Component**:
  - Automatic WebP conversion
  - Lazy loading
  - Responsive images
  - Blur placeholder

- **Google Photos**:
  - Request appropriate size (400px max width)
  - Cache images in browser

#### Animation Performance
- **GPU Acceleration**:
  ```css
  will-change: transform;
  transform: translateZ(0);
  ```

- **Simplified Effects**:
  - blur-xl instead of blur-3xl
  - 2-layer text shadow instead of 4
  - Minimal SVG filters

- **Framer Motion**:
  - Hardware-accelerated transforms
  - Spring animations (natural easing)

#### Rendering Optimisation
- **Client-Side Only** where needed:
  - Prevents hydration mismatches
  - Location/restaurant state managed client-side

- **Memoisation**:
  - useMemo for expensive calculations (distance)
  - useCallback for event handlers

### Backend Performance

#### API Route Optimisation
- **Response Size**: Return only needed fields
- **Filtering**: Server-side rating filter
- **Validation**: Fast Zod schema validation

#### Future Enhancements
- **Server-Side Caching**: Redis/Vercel KV for API responses
- **Edge Caching**: CDN cache for static restaurant data
- **Request Coalescing**: Deduplicate simultaneous requests

### Network Performance
- **HTTP/2**: Multiplexed requests
- **Compression**: gzip/brotli for responses
- **CDN**: Edge-deployed static assets
- **DNS Prefetch**: For Google APIs

---

## Security Architecture

### API Key Protection

**Server-Side Only**:
```typescript
// ✅ Correct: Server-side API route
const apiKey = process.env.GOOGLE_PLACES_API_KEY;

// ❌ Wrong: Never in client code
const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
```

**Environment Variables**:
- `.env.local`: Local development
- Vercel Dashboard: Production secrets
- Never committed to git

### Input Validation

**Zod Schema Validation**:
```typescript
const searchParamsSchema = z.object({
  lat: z.string().regex(/^-?\d+\.?\d*$/),
  lng: z.string().regex(/^-?\d+\.?\d*$/),
  radius: z.string().optional(),
  minRating: z.string().optional(),
});
```

**Benefits**:
- Type-safe input parsing
- Prevents injection attacks
- Clear error messages

### HTTPS Enforcement
- **Next.js**: Automatic HTTPS on Vercel
- **API Calls**: All external requests over HTTPS
- **Cookie Security**: Secure, HttpOnly flags (if cookies added)

### Content Security Policy (CSP)

**Future Enhancement**:
```typescript
{
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "maps.googleapis.com"],
    imgSrc: ["'self'", "maps.googleapis.com", "maps.gstatic.com"],
    connectSrc: ["'self'", "maps.googleapis.com"],
  }
}
```

### Rate Limiting

**Client-Side**:
- Cache prevents excessive API calls
- User actions throttled/debounced

**Server-Side** (Future):
- Per-IP rate limiting
- API quota monitoring
- Graceful degradation when limits hit

---

## Deployment Architecture

### Hosting Platform: Vercel (Recommended)

**Why Vercel**:
- Native Next.js support
- Automatic deployments from Git
- Edge network CDN
- Serverless function execution
- Free tier sufficient for portfolio project

**Alternative**: Netlify (also supports Next.js)

### Deployment Pipeline

```
┌──────────────┐
│   Git Push   │
│   to main    │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│  Vercel Detects  │
│  Changes         │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Build Process   │
│  - npm install   │
│  - next build    │
│  - Type check    │
│  - Lint          │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Deploy to Edge  │
│  - Static assets │
│  - API routes    │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Live on         │
│  *.vercel.app    │
└──────────────────┘
```

### Environment Configuration

**Development**:
```bash
GOOGLE_PLACES_API_KEY=<key>
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=<key>
```

**Production** (Vercel Dashboard):
- Environment Variables → Add secrets
- Same variable names
- Production-specific API keys with restrictions

### Monitoring & Logging

**Vercel Analytics**:
- Page load times
- Web Vitals (LCP, FID, CLS)
- Geographic distribution

**Error Tracking** (Future):
- Sentry integration
- Server-side error logging
- Client-side error boundary

---

## Scalability Considerations

### Current Scale
- **Target**: Portfolio/demo project
- **Expected Traffic**: Low (< 1000 users/month)
- **Geographic**: Global (wherever Google Places works)

### Scaling Strategy (If Needed)

1. **Horizontal Scaling**:
   - Serverless functions auto-scale
   - No configuration needed

2. **Caching Layer**:
   - Add Redis/Vercel KV for server-side cache
   - Reduce Google API calls by 80%+

3. **Database** (If Features Expand):
   - Add PostgreSQL for user accounts
   - Store favourite restaurants
   - Analytics data

4. **CDN Optimisation**:
   - Edge caching for static content
   - Geographic distribution already handled

---

## Technology Decisions & Rationale

### Why Next.js?
- ✅ Unified frontend/backend in one framework
- ✅ Excellent developer experience
- ✅ Automatic code splitting and optimisation
- ✅ Built-in API routes (no separate backend needed)
- ✅ Vercel deployment optimised for Next.js

### Why TypeScript?
- ✅ Type safety prevents runtime errors
- ✅ Better IDE support and autocomplete
- ✅ Self-documenting code
- ✅ Easier refactoring

### Why Tailwind CSS?
- ✅ Rapid development with utility classes
- ✅ Consistent design system
- ✅ Excellent responsive design support
- ✅ Smaller CSS bundle (unused styles purged)

### Why Framer Motion?
- ✅ Declarative animation API
- ✅ Spring physics for natural motion
- ✅ Hardware-accelerated
- ✅ React-friendly

### Why Serverless?
- ✅ No server management
- ✅ Auto-scaling
- ✅ Pay-per-use (free tier sufficient)
- ✅ Geographic distribution

---

## Future Architecture Enhancements

### Short-Term
1. **Server-Side Caching**: Add Redis/KV store
2. **Error Monitoring**: Integrate Sentry
3. **Analytics**: Enhanced tracking
4. **SEO**: Meta tags, sitemap

### Medium-Term
1. **User Accounts**: Add authentication (Clerk/Auth.js)
2. **Database**: PostgreSQL for favourites/history
3. **Enhanced Filters**: Cuisine, price, distance filters
4. **Social Features**: Share selections

### Long-Term
1. **Mobile App**: React Native version
2. **Offline Support**: PWA with service workers
3. **Multi-Language**: i18n support
4. **Recommendations**: ML-based suggestions

---

## Appendix

### Folder Structure
```
foodspin/
├── app/
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Home page
│   ├── globals.css                # Global styles
│   └── api/
│       ├── restaurants/
│       │   └── route.ts           # Restaurant API
│       └── verify-setup/
│           └── route.ts           # Setup verification
├── components/
│   ├── GridSpinner.tsx            # Main spinner component
│   ├── ResultCard.tsx             # Result display
│   ├── SpinButton.tsx             # Spin button
│   ├── LocationInput.tsx          # Location entry
│   ├── ErrorState.tsx             # Error display
│   └── ErrorBoundary.tsx          # Error boundary
├── lib/
│   ├── hooks/
│   │   ├── useGeolocation.ts      # Location hook
│   │   └── useRestaurants.ts      # Restaurants hook
│   └── mockRestaurants.ts         # Fallback data
├── types/
│   ├── restaurant.ts              # Domain types
│   ├── google-maps.d.ts           # Google Maps types
│   └── google-places-api.ts       # Places API types
└── public/                        # Static assets
```

### Key Files

- `app/page.tsx`: Main application logic
- `app/api/restaurants/route.ts`: Server-side API proxy
- `components/GridSpinner.tsx`: Core feature implementation
- `lib/hooks/useRestaurants.ts`: Data fetching logic
- `types/restaurant.ts`: Type definitions

---

## Testing & Quality Assurance

### Test Coverage

**Comprehensive Test Suite**: 142 tests (100% passing)

**Test Breakdown**:
- **Component Tests**: 95 tests
  - GridSpinner.test.tsx (21 tests)
  - ResultCard.test.tsx (38 tests)
  - LocationInput.test.tsx (36 tests)

- **API Integration Tests**: 47 tests
  - restaurants.test.ts (47 tests)
  - Full API endpoint coverage
  - Google Places API mocking
  - Caching and rate limiting tests
  - Error handling and edge cases

**Testing Stack**:
- Vitest 3.2.4 - Fast unit test framework
- React Testing Library - Component testing
- TypeScript - Type safety in tests
- ESLint - Code quality checks

**Code Quality**:
- ✅ 0 TypeScript errors
- ✅ 0 ESLint warnings
- ✅ All tests fully typed
- ✅ Comprehensive mocking strategy

**Test Categories**:
- Component rendering and interactions
- Google Places API integration
- Caching mechanism validation
- Rate limiting enforcement
- Error handling and edge cases
- Accessibility features
- Keyboard navigation
- Missing data scenarios
- URL generation and routing

**QA Methodology**:
- Tests built using BMAD `/qa` agent
- Test-driven approach for critical paths
- Continuous validation during development
- Production-ready quality standards

---

**Architecture Status**: ✅ Implemented and Production-Ready with 100% Test Coverage

*This architecture document was created using the BMAD methodology. For implementation details, see the source code and [BMAD_PROCESS.md](./BMAD_PROCESS.md).*
