# Epic 003: Google Places API Integration

**Epic ID**: EPIC-003
**Status**: ✅ Complete
**Priority**: P0 (Critical)
**Created**: 2026-01-29
**Completed**: 2026-01-29

---

## Overview

Integrate Google Places API to fetch nearby restaurants based on user location, with server-side proxy for API key security, comprehensive error handling, and client-side caching for performance and cost optimisation.

---

## Business Value

**User Impact**: Critical - Provides real, up-to-date restaurant data

**Problem Solved**:
- Real-time restaurant data from trusted source (Google)
- Ratings and photos from actual users
- Accurate location and hours information
- No manual data entry or maintenance required

**Success Metrics**:
- 95%+ API call success rate
- < 1 second average API response time
- 80%+ cache hit rate (reduces API costs)
- < $50/month API costs (stay within free tier)

---

## User Stories

- [STORY-006](../stories/story-006-api-integration.md): Fetch nearby restaurants
- [STORY-007](../stories/story-007-error-handling.md): Comprehensive error handling

---

## Technical Approach

### Architecture

**Server-Side Proxy Pattern**:
```
Client → Next.js API Route → Google Places API
```

**Why Server-Side**:
- Protects API key from client exposure
- Enables request transformation/filtering
- Allows server-side caching (future)
- Rate limiting and abuse prevention

### Implementation

1. **API Route** (`/api/restaurants`):
   - Input validation with Zod schema
   - Google Places Nearby Search API call
   - Response transformation (Google format → internal format)
   - Filtering (minimum rating threshold)
   - Error handling with specific status codes

2. **useRestaurants Hook**:
   - Fetches restaurants from API route
   - Client-side caching (sessionStorage, 1 hour TTL)
   - Distance calculation (Haversine formula)
   - Error state management
   - Loading state tracking

3. **Error Handling**:
   - REQUEST_DENIED → 403 (API access denied)
   - OVER_QUERY_LIMIT → 429 (Rate limit)
   - ZERO_RESULTS → 204 (No restaurants)
   - INVALID_REQUEST → 400 (Bad input)
   - Unknown errors → 500 (Server error)

### Google Places API

**Endpoint**: Nearby Search
```
GET https://maps.googleapis.com/maps/api/place/nearbysearch/json
?location=51.5074,-0.1278
&radius=5000
&type=restaurant
&key=API_KEY
```

**Response Fields Used**:
- `place_id`: Unique identifier
- `name`: Restaurant name
- `rating`: 0-5 star rating
- `user_ratings_total`: Review count
- `price_level`: 1-4 ($-$$$$)
- `types`: Cuisine types (filtered)
- `vicinity`: Address
- `geometry.location`: Coordinates
- `photos[0].photo_reference`: Main photo

**Place Photos API**:
```
https://maps.googleapis.com/maps/api/place/photo
?maxwidth=400
&photo_reference=REFERENCE
&key=API_KEY
```

---

## Acceptance Criteria

- [x] API route validates input parameters (Zod schema)
- [x] Fetches restaurants within 5km radius
- [x] Filters restaurants by minimum rating (3.5+ stars default)
- [x] Returns 12+ restaurants for rotation
- [x] Transforms Google response to internal format
- [x] Extracts and formats cuisine types
- [x] Constructs photo URLs from photo references
- [x] Calculates distance from user location
- [x] Caches results in sessionStorage (1 hour TTL)
- [x] Handles all Google API error statuses
- [x] Returns specific error types to client
- [x] ErrorState component displays user-friendly messages
- [x] Stale-while-revalidate: serve cached on error
- [x] API key never exposed to client
- [x] No API key in client-side code or network responses

---

## Out of Scope

- Place Details API (extended information)
- Place Search API (text-based search)
- Server-side caching (Redis/KV store)
- Multiple API fallbacks (Yelp, etc.)
- Pagination for > 20 results
- Custom rating source

---

## Dependencies

**Technical**:
- Google Cloud Console project
- Google Places API enabled
- Billing enabled (free tier $200/month)
- API key without HTTP referrer restrictions (server-side use)

**Other Epics**:
- [EPIC-001](./epic-001-location-detection.md): Location detection (provides coordinates)

---

## Risks & Mitigations

**Risk 1: API costs exceed free tier**
- **Impact**: High (ongoing cost burden)
- **Mitigation**: Aggressive caching (1 hour), monitor usage, rate limiting

**Risk 2: API key restrictions blocking requests**
- **Impact**: High (app completely broken)
- **Mitigation**: Server-side use only (no HTTP referrer restrictions), clear setup docs

**Risk 3: Google API downtime**
- **Impact**: Medium (temporary outage)
- **Mitigation**: Stale-while-revalidate (serve cached data), fallback to sample data

**Risk 4: Inaccurate/outdated restaurant data**
- **Impact**: Low (Google data generally reliable)
- **Mitigation**: Show data source, allow user feedback (future)

---

## Error Handling Design

### Error Types & UX

**1. API Access Denied (403)**:
- **Cause**: API not enabled, billing disabled, or key restrictions
- **UI**: 🔐 API Access Denied
- **Suggestions**:
  - Check Places API is enabled
  - Verify billing enabled
  - Ensure API key restrictions allow localhost
- **Actions**: Try Again, Use Sample Data

**2. Rate Limit Exceeded (429)**:
- **Cause**: Too many requests in short time
- **UI**: ⏱️ Too Many Requests
- **Suggestions**:
  - Wait a moment and try again
  - Retry after header indicates wait time
- **Actions**: Try Again (disabled for retry duration)

**3. No Restaurants Found (204)**:
- **Cause**: No restaurants in area meeting criteria
- **UI**: 🍽️ No Restaurants Found
- **Suggestions**:
  - Try different location
  - Lower rating filter (future)
- **Actions**: Change Location, Use Sample Data

**4. Network Error**:
- **Cause**: Offline, DNS failure, CORS issue
- **UI**: 📡 Network Error
- **Suggestions**:
  - Check internet connection
  - Try again in a moment
- **Actions**: Try Again

---

## Implementation Notes

### Files Created

- `app/api/restaurants/route.ts` - API route handler
- `lib/hooks/useRestaurants.ts` - Data fetching hook
- `types/google-places-api.ts` - Google API types
- `app/api/verify-setup/route.ts` - API key verification endpoint

### Key Technical Decisions

1. **Zod for Input Validation**:
   - Type-safe parameter parsing
   - Clear error messages
   - Runtime validation

2. **SessionStorage for Caching**:
   - 1 hour TTL balances freshness with API cost
   - Per-location caching (lat/lng key)
   - Stale-while-revalidate on errors

3. **Distance Calculation**:
   - Haversine formula for accurate km distances
   - Calculated client-side (not returned by Google)
   - Displayed in ResultCard

4. **Cuisine Type Extraction**:
   - Filter Google's `types` array for relevant types
   - Remove generic types ("establishment", "point_of_interest")
   - Title case formatting ("italian_restaurant" → "Italian")

### API Cost Estimation

**Nearby Search**: $32 per 1000 requests
**Place Photos**: $7 per 1000 requests

**With 1-hour caching**:
- 100 unique users/day = 100 API calls/day
- 3000 calls/month = $96/month (within $200 free tier ✅)

**Without caching**:
- 100 users × 3 spins = 300 calls/day
- 9000 calls/month = $288/month (exceeds free tier ❌)

**Result**: Caching reduces costs by 67%

---

## Testing

### Test Cases

1. **Happy Path**: Location → API call → 12+ restaurants returned → cached
2. **Cache Hit**: Same location within 1 hour → instant return, no API call
3. **Cache Miss**: Different location → API call
4. **Cache Expired**: Same location after 1 hour → new API call
5. **API Denied**: Return 403 with helpful error message
6. **Rate Limit**: Return 429 with retry-after header
7. **Zero Results**: Return 204, suggest location change
8. **Network Error**: Serve cached if available, else error
9. **Invalid Input**: Return 400 for malformed lat/lng
10. **Photo URL Construction**: Correctly builds Google Photos URL

### Manual Testing Checklist

- [x] Canterbury, UK: Returns local restaurants
- [x] London, UK: Returns 12+ restaurants
- [x] New York, US: Returns US restaurants
- [x] Tokyo, Japan: Returns Japanese restaurants
- [x] Rural area: Handles sparse results gracefully
- [x] Invalid API key: Shows 403 error
- [x] Network offline: Shows network error
- [x] Cache persistence: Data survives page refresh
- [x] Cache expiry: New data after 1 hour
- [x] Distance calculation: Accurate km distances

---

## Security Considerations

### API Key Protection

**✅ Correct**:
```typescript
// Server-side only
const apiKey = process.env.GOOGLE_PLACES_API_KEY;
```

**❌ Incorrect**:
```typescript
// Never expose in client code
const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
```

### Best Practices Implemented

- API key in environment variables
- `.env.local` gitignored
- Server-side API route proxy
- No API key in network responses
- No API key in client JavaScript bundles
- Input validation prevents injection attacks

---

## Monitoring & Observability

### Logs to Track

- API call success/failure rate
- Response times
- Error types and frequency
- Cache hit/miss ratio
- API quota usage

### Alerts (Future)

- API error rate > 5%
- Response time > 2 seconds
- Quota approaching limit (80% of free tier)

---

## Completion Checklist

- [x] All user stories implemented
- [x] Acceptance criteria met
- [x] Manual testing completed across geographies
- [x] Error handling comprehensive
- [x] Caching working correctly
- [x] API key security verified
- [x] No TypeScript errors
- [x] No ESLint warnings
- [x] Documentation updated

---

**Epic Status**: ✅ Complete - Robust API integration with excellent error handling

*Part of BMAD methodology documentation. See [BMAD_PROCESS.md](../BMAD_PROCESS.md) for full development workflow.*
