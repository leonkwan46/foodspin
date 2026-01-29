# User Story 001: Auto-Detect User Location

**Story ID**: STORY-001
**Epic**: [EPIC-001](../epics/epic-001-location-detection.md) - Location Detection & Manual Entry
**Status**: ✅ Complete
**Priority**: P0 (Critical)
**Points**: 5
**Created**: 2026-01-29
**Completed**: 2026-01-29

---

## User Story

**As a** hungry user visiting FoodSpin
**I want** the app to automatically detect my current location
**So that** I can quickly see nearby restaurants without manual input

---

## Acceptance Criteria

### Must Have

- [x] On page load, automatically request browser geolocation permission
- [x] Show loading state while waiting for location: "🔍 Finding your location..."
- [x] Display detected location status: "📍 Searching near your location"
- [x] Cache location in sessionStorage for 1 hour
- [x] Skip geolocation request if valid cache exists
- [x] Handle permission granted: Proceed to fetch restaurants
- [x] Handle permission denied: Show manual entry form
- [x] Handle timeout (10 seconds): Show error with retry option
- [x] Handle position unavailable: Show manual entry option

### Should Have

- [x] Timeout after 10 seconds if no response
- [x] Accept cached position up to 1 hour old
- [x] Do not require high accuracy (faster, less battery)
- [x] Clear error messages for each failure type

### Nice to Have

- [ ] Reverse geocode coordinates to human-readable address (future)
- [ ] Show accuracy circle on map (future)
- [ ] Remember permission choice across sessions (browser handles this)

---

## User Flow

```
1. User lands on FoodSpin homepage
   ↓
2. useGeolocation hook checks sessionStorage
   ↓
3a. Cache HIT (< 1 hour old)
    → Use cached location
    → Skip to Step 5
   ↓
3b. Cache MISS or expired
    → Continue to Step 4
   ↓
4. Call navigator.geolocation.getCurrentPosition()
   ↓
5a. Permission GRANTED
    → Receive coordinates
    → Cache in sessionStorage
    → Update state with location
    → Proceed to fetch restaurants
   ↓
5b. Permission DENIED
    → Set error: PERMISSION_DENIED
    → Show manual entry form
   ↓
5c. TIMEOUT (10 seconds)
    → Set error: TIMEOUT
    → Show retry option
   ↓
5d. Position UNAVAILABLE
    → Set error: POSITION_UNAVAILABLE
    → Show manual entry form
```

---

## Technical Implementation

### Hook: useGeolocation.ts

**State Management**:
```typescript
interface GeolocationState {
  location: Location | null;
  isLoading: boolean;
  error: GeolocationError;
}
```

**Error Types**:
```typescript
type GeolocationError =
  | 'PERMISSION_DENIED'
  | 'POSITION_UNAVAILABLE'
  | 'TIMEOUT'
  | null;
```

**Caching Logic**:
```typescript
// Check cache on mount
const cached = sessionStorage.getItem('foodspin_location');
if (cached) {
  const data = JSON.parse(cached);
  const age = Date.now() - data.timestamp;
  if (age < 60 * 60 * 1000) { // 1 hour TTL
    return cachedLocation;
  }
}
```

**API Call**:
```typescript
navigator.geolocation.getCurrentPosition(
  onSuccess,
  onError,
  {
    enableHighAccuracy: false, // Faster, less battery
    timeout: 10000,            // 10 seconds
    maximumAge: 3600000,       // Accept 1 hour old
  }
);
```

---

## UI/UX Specifications

### Loading State
```
┌─────────────────────────────────┐
│   🔍 Finding your location...   │
└─────────────────────────────────┘
```
- Centered text
- Gray-600 color
- Animated pulse

### Success State
```
┌─────────────────────────────────┐
│ 📍 Searching near your location │
│       Change location           │ ← Link
└─────────────────────────────────┘
```
- Location emoji + status text
- Small "Change location" link below

### Error States

**Permission Denied**:
```
┌─────────────────────────────────┐
│           📍                     │
│                                 │
│  Location Unavailable           │
│                                 │
│  Location permission denied.    │
│  Enable location services or    │
│  enter your location manually.  │
│                                 │
│  [Try Again] [Enter Manually]   │
└─────────────────────────────────┘
```

**Timeout**:
```
┌─────────────────────────────────┐
│  Location request timed out.    │
│  Please try again or enter      │
│  your location manually.        │
│                                 │
│  [Try Again] [Enter Manually]   │
└─────────────────────────────────┘
```

---

## Test Cases

### Manual Test Scenarios

1. **First Visit - Permission Granted**:
   - Clear sessionStorage
   - Load page
   - Grant location permission
   - ✅ Location detected and displayed
   - ✅ Cached in sessionStorage

2. **Return Visit - Cache Hit**:
   - Reload page (within 1 hour)
   - ✅ Location loaded from cache
   - ✅ No permission prompt

3. **Permission Denied**:
   - Block location permission
   - Load page
   - ✅ Error message displayed
   - ✅ Manual entry form shown

4. **Timeout** (simulate):
   - Reduce timeout to 1ms in code
   - Load page
   - ✅ Timeout error after 1ms
   - ✅ Retry option available

5. **Cache Expiry**:
   - Set cached timestamp to 2 hours ago
   - Reload page
   - ✅ New location request triggered

### Automated Test Cases (Future)

```typescript
describe('useGeolocation', () => {
  it('returns cached location if fresh', () => {
    // Test cache hit logic
  });

  it('requests new location if cache expired', () => {
    // Test cache miss logic
  });

  it('handles permission denied error', () => {
    // Test error state
  });
});
```

---

## Browser Compatibility

### Geolocation API Support

- ✅ Chrome 5+
- ✅ Firefox 3.5+
- ✅ Safari 5+
- ✅ Edge (all versions)
- ✅ iOS Safari 3.2+
- ✅ Android Browser 2.1+

**Fallback**: If `navigator.geolocation` undefined, show manual entry immediately

---

## Privacy Considerations

### User Data

- **Collected**: Latitude, longitude coordinates
- **Storage**: sessionStorage only (cleared when browser closes)
- **Transmission**: Sent to Google Places API (server-side)
- **Third Parties**: Google receives coordinates for restaurant search
- **Retention**: 1 hour in browser, not persisted server-side

### Compliance

- **GDPR**: No personal data stored long-term
- **CCPA**: No sale of location data
- **Permission**: Browser native permission flow (industry standard)

---

## Performance Considerations

### Metrics

- **Time to location**: < 2 seconds (typical)
- **Cache hit rate**: 70%+ (estimated, based on 1-hour TTL)
- **Timeout rate**: < 5% (most users grant permission quickly)

### Optimisations

- `enableHighAccuracy: false`: Faster response, sufficient accuracy
- `maximumAge: 1 hour`: Accept slightly stale position
- SessionStorage caching: Instant on cache hit

---

## Dependencies

### External

- Browser Geolocation API (standard)
- sessionStorage API (standard)

### Internal

- None (foundational feature)

---

## Definition of Done

- [x] useGeolocation hook implemented
- [x] Caching logic working (1-hour TTL)
- [x] All error states handled
- [x] Loading state displays correctly
- [x] Success state displays location status
- [x] Manual testing on Chrome, Safari, Firefox
- [x] Mobile testing on iOS and Android
- [x] TypeScript types defined
- [x] No ESLint warnings
- [x] Code reviewed and merged

---

## Related Stories

- [STORY-002](./story-002-manual-location.md): Manual location entry fallback
- [STORY-003](./story-003-location-caching.md): Location caching strategy

---

**Story Status**: ✅ Complete - Auto-detection working reliably across browsers

*Part of BMAD methodology documentation. See [BMAD_PROCESS.md](../BMAD_PROCESS.md) for full development workflow.*
