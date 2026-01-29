# Product Requirements Document (PRD)
# FoodSpin - Restaurant Selection App

**Document Version**: 1.0
**Last Updated**: 2026-01-29
**Product Owner**: Leon Kwan
**Status**: Complete

---

## Executive Summary

FoodSpin is a web application that helps users make quick restaurant decisions by presenting nearby dining options in an engaging grid format with random selection. The app solves the common problem of "decision paralysis" when choosing where to eat by gamifying the selection process.

**Problem**: People often spend too much time deciding where to eat, cycling through the same few options.

**Solution**: A fast, fun restaurant selector that presents 6 nearby options with photos, then randomly selects one with a 1-second animation.

**Target Users**:
- Individuals looking for quick meal decisions
- Groups who can't agree on where to eat
- Food enthusiasts exploring new restaurants

**Key Differentiators**:
- Faster than traditional restaurant apps (1-second decision vs. endless scrolling)
- Visual-first approach with restaurant photos
- No choice paralysis - the app decides for you
- Works with real data from Google Places API

---

## Goals & Success Metrics

### Business Goals
1. Demonstrate modern full-stack development capabilities
2. Showcase AI-assisted development workflow (BMAD methodology)
3. Create portfolio piece for potential employers
4. Build production-ready application

### User Goals
1. Make restaurant decisions quickly (< 5 seconds)
2. Discover new nearby restaurants
3. Enjoy a fun, engaging selection process
4. Get reliable information (ratings, cuisine, distance)

### Success Metrics
1. **Performance**: 60fps animations, < 2s initial load
2. **Accessibility**: WCAG AA compliance
3. **Code Quality**: 0 TypeScript errors, 0 ESLint warnings
4. **User Experience**: Intuitive interface requiring no instructions

---

## User Stories & Use Cases

### Primary User Stories

**US-1: Quick Decision Making**
> As a hungry user, I want to quickly get a restaurant suggestion so that I can stop deliberating and go eat.

**Acceptance Criteria**:
- Grid displays 6 restaurant options with photos
- Spin animation completes in 1 second
- Selected restaurant is clearly highlighted
- Result shows name, rating, cuisine, and distance

**US-2: Location-Based Results**
> As a user, I want to see restaurants near my current location so that I can actually visit them.

**Acceptance Criteria**:
- App automatically detects user location
- Manual location entry available as fallback
- Restaurants shown are within 5km radius
- Distance displayed for each restaurant

**US-3: Refresh Options**
> As a user, I want to get different restaurant options if I don't like the initial suggestions.

**Acceptance Criteria**:
- "Different Options" button clearly visible
- Clicking button shows 6 new restaurants
- Options rotate through available results
- Smooth transition when changing options

**US-4: Get Directions**
> As a user, I want to easily navigate to the selected restaurant so that I can find it.

**Acceptance Criteria**:
- "Get Directions" button on result card
- Opens Google Maps with restaurant location
- Works on both mobile and desktop
- Opens in new tab/app

### Secondary User Stories

**US-5: Visual Appeal**
> As a user, I want to see what restaurants look like so that I can make an informed choice about the selection.

**Acceptance Criteria**:
- Restaurant photos displayed in grid
- Photos from Google Places API
- Fallback image if no photo available
- Images optimised for performance

**US-6: Error Handling**
> As a user, I want clear error messages when something goes wrong so that I know what to do.

**Acceptance Criteria**:
- Friendly error messages for common issues
- Actionable suggestions (e.g., "Enable location services")
- Fallback to sample data if API fails
- Retry buttons where appropriate

---

## Features & Requirements

### Must-Have Features (MVP)

#### F1: Grid-Based Selection
- **Priority**: P0 (Critical)
- **Description**: Display 6 restaurants in 3×2 grid layout
- **Requirements**:
  - Restaurant photos from Google Places
  - Restaurant name and cuisine type on each card
  - Responsive grid (mobile: 2×3, desktop: 3×2)
  - Clear visual hierarchy

#### F2: Random Selection Animation
- **Priority**: P0 (Critical)
- **Description**: 1-second animation that randomly highlights options before stopping on final selection
- **Requirements**:
  - Truly random selection (not sequential pattern)
  - Three phases: speed up (200ms), constant (500ms), slow down (300ms)
  - Visual highlighting of current selection
  - Confetti celebration on completion

#### F3: Google Places API Integration
- **Priority**: P0 (Critical)
- **Description**: Fetch real restaurant data based on user location
- **Requirements**:
  - Server-side API proxy for security
  - 5km search radius
  - Minimum 3.5 star rating filter
  - Return 12+ restaurants for rotation
  - Error handling for all API status codes

#### F4: Location Detection
- **Priority**: P0 (Critical)
- **Description**: Automatically detect user location with manual fallback
- **Requirements**:
  - Browser geolocation API integration
  - Location permission handling
  - Manual address input with Google Places Autocomplete
  - Cache location for 1 hour
  - Clear location status display

#### F5: Result Display
- **Priority**: P0 (Critical)
- **Description**: Show selected restaurant with detailed information
- **Requirements**:
  - Restaurant photo with gradient overlay
  - Name, rating, cuisine types
  - Distance from user location
  - "Get Directions" button to Google Maps
  - Auto-scroll to result card

### Should-Have Features

#### F6: Error States
- **Priority**: P1 (High)
- **Description**: Comprehensive error handling with user guidance
- **Requirements**:
  - Specific error messages for each failure type
  - Visual error state components
  - Retry functionality
  - Fallback to sample data option

#### F7: Responsive Design
- **Priority**: P1 (High)
- **Description**: Optimised experience for mobile and desktop
- **Requirements**:
  - Mobile-first approach
  - Touch-friendly interactions
  - Adaptive layouts
  - Performance on mobile networks

#### F8: Accessibility
- **Priority**: P1 (High)
- **Description**: WCAG AA compliance
- **Requirements**:
  - 4.5:1 colour contrast ratios
  - Keyboard navigation support
  - Screen reader compatibility
  - Semantic HTML structure

### Nice-to-Have Features (Future)

#### F9: User Favourites
- **Priority**: P2 (Low)
- **Description**: Save favourite restaurants for quick access
- **Implementation**: localStorage-based

#### F10: Filters
- **Priority**: P2 (Low)
- **Description**: Filter by cuisine, price, rating, distance
- **Implementation**: Client-side filtering of results

#### F11: Social Sharing
- **Priority**: P2 (Low)
- **Description**: Share selected restaurant on social media
- **Implementation**: Web Share API + custom cards

---

## Technical Requirements

### Performance Requirements
- **Initial Load**: < 2 seconds on 3G
- **Animation**: Consistent 60fps
- **API Response**: < 1 second for restaurant fetch
- **Images**: Lazy loading, Next.js Image optimisation
- **Bundle Size**: < 500KB initial JavaScript

### Browser Support
- **Desktop**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: iOS 14+, Android 5+
- **Progressive Enhancement**: Works without JavaScript for critical content

### Accessibility Requirements
- **WCAG Level**: AA compliance
- **Colour Contrast**: 4.5:1 for normal text, 3:1 for large text
- **Keyboard Navigation**: All interactive elements accessible
- **Screen Readers**: Proper ARIA labels and semantic HTML

### Security Requirements
- **API Keys**: Server-side only, never exposed to client
- **HTTPS**: All requests over secure connection
- **Input Validation**: Validate all user inputs
- **Rate Limiting**: Prevent API abuse

---

## User Experience Requirements

### Visual Design
- **Colour Palette**: Warm food-themed (orange, amber, yellow gradients)
- **Typography**: Clear, readable fonts optimised for web
- **Photography**: High-quality restaurant photos from Google Places
- **Animations**: Smooth, performant, purposeful

### Interaction Design
- **Primary Action**: Large, prominent "SPIN!" button
- **Secondary Actions**: Clearly labelled with appropriate hierarchy
- **Feedback**: Immediate visual response to all interactions
- **Loading States**: Clear indicators during async operations

### Responsive Behaviour
- **Mobile**: Touch-optimised, vertical layout priority
- **Tablet**: Balanced layout, touch and mouse support
- **Desktop**: Optimised for larger screens, hover states

---

## Data Requirements

### Restaurant Data Model
```typescript
interface Restaurant {
  id: string;                    // Google Place ID
  name: string;                  // Restaurant name
  rating?: number;               // 0-5 stars
  userRatingsTotal?: number;     // Number of reviews
  priceLevel?: number;           // 1-4 ($-$$$$)
  cuisineTypes: string[];        // e.g., ["Italian", "Pizza"]
  address: string;               // Full address
  location: {
    lat: number;
    lng: number;
  };
  distance?: number;             // km from user
  photoUrl?: string;             // Main photo URL
  phoneNumber?: string;
  openNow?: boolean;
}
```

### Caching Strategy
- **Location**: 1 hour in sessionStorage
- **Restaurants**: 1 hour in sessionStorage (keyed by lat/lng)
- **API Responses**: Server-side caching for 5 minutes

---

## API Requirements

### Google Places API (Nearby Search)
- **Endpoint**: `https://maps.googleapis.com/maps/api/place/nearbysearch/json`
- **Parameters**:
  - `location`: User's lat/lng
  - `radius`: 5000 (5km)
  - `type`: restaurant
  - `opennow`: false (include closed restaurants)
- **Rate Limits**: Stay within free tier (Google provides $200/month credit)

### Internal API Routes

#### GET `/api/restaurants`
**Query Parameters**:
- `lat`: number (required)
- `lng`: number (required)
- `radius`: number (optional, default: 5000)
- `minRating`: number (optional, default: 3.5)

**Response**:
```json
{
  "restaurants": [
    {
      "id": "ChIJ...",
      "name": "Restaurant Name",
      "rating": 4.5,
      "cuisineTypes": ["Italian"],
      "location": { "lat": 51.5, "lng": -0.1 },
      "photoUrl": "https://...",
      "address": "123 Main St"
    }
  ]
}
```

**Error Responses**:
- `403`: API access denied
- `429`: Rate limit exceeded
- `500`: Server error

---

## Non-Functional Requirements

### Scalability
- **Users**: Designed for portfolio/demo use
- **Geographic Coverage**: Global (wherever Google Places API works)
- **Concurrent Users**: Not a primary concern for portfolio project

### Maintainability
- **Code Quality**: TypeScript for type safety
- **Testing**: Manual testing with clear test cases
- **Documentation**: Comprehensive README and BMAD process docs
- **Linting**: ESLint + TypeScript strict mode

### Reliability
- **Uptime**: Depends on Google Places API availability
- **Error Recovery**: Graceful degradation to sample data
- **Data Consistency**: Real-time data from Google

---

## Constraints & Assumptions

### Constraints
1. **Google Places API**: Free tier limits ($200/month credit)
2. **Browser APIs**: Requires geolocation support
3. **Network**: Requires internet connection for live data
4. **Deployment**: Serverless deployment (Vercel/Netlify)

### Assumptions
1. Users will grant location permission or enter location manually
2. Google Places API will be available and reliable
3. Users have modern browsers (last 2 years)
4. Users understand the concept of a "random selector"

### Out of Scope
1. User accounts and authentication
2. Restaurant reviews/ratings (use Google's)
3. Reservations or ordering
4. Saving history of selections
5. Multi-language support
6. Dark mode (future enhancement)

---

## Dependencies

### External Services
- **Google Places API**: Core restaurant data
- **Google Maps**: Directions and geocoding
- **Vercel/Netlify**: Hosting platform

### Libraries & Frameworks
- **Next.js 16**: React framework
- **React 19**: UI library
- **TypeScript 5**: Type safety
- **Tailwind CSS 4**: Styling
- **Framer Motion 12**: Animations
- **canvas-confetti**: Celebration effects

---

## Risks & Mitigation

### Risk 1: Google Places API Costs
- **Impact**: High
- **Probability**: Medium
- **Mitigation**:
  - Monitor API usage
  - Implement aggressive caching
  - Fallback to sample data
  - Stay within free tier limits

### Risk 2: Location Permission Denied
- **Impact**: High
- **Probability**: High
- **Mitigation**:
  - Manual location entry as primary fallback
  - Clear instructions for enabling location
  - Sample data option

### Risk 3: No Restaurants Found
- **Impact**: Medium
- **Probability**: Low
- **Mitigation**:
  - Expand search radius if no results
  - Clear error messages
  - Suggest nearby cities

### Risk 4: Performance on Mobile
- **Impact**: Medium
- **Probability**: Medium
- **Mitigation**:
  - Performance budget monitoring
  - Image optimisation
  - Simplified animations on low-end devices
  - Progressive enhancement

---

## Timeline & Milestones

**Phase 1: Planning & Design** (Completed)
- ✅ PRD creation
- ✅ Architecture design
- ✅ UX specification
- ✅ Technical feasibility assessment

**Phase 2: Core Implementation** (Completed)
- ✅ Google Places API integration
- ✅ Location detection
- ✅ Grid spinner component
- ✅ Result display

**Phase 3: Refinement** (Completed)
- ✅ Error handling
- ✅ Accessibility compliance
- ✅ Performance optimisation
- ✅ TypeScript/ESLint cleanup

**Phase 4: Documentation** (Completed)
- ✅ README
- ✅ BMAD process documentation
- ✅ Planning documents (this file)
- ✅ Code comments

---

## Approval & Sign-Off

**Product Owner**: Leon Kwan
**Date**: 2026-01-29
**Status**: Approved ✅

**Technical Lead**: Leon Kwan
**Date**: 2026-01-29
**Status**: Approved ✅

---

*This PRD was created using the BMAD methodology as part of a systematic AI-assisted development process. For more details on how this project was built, see [BMAD_PROCESS.md](./BMAD_PROCESS.md).*
