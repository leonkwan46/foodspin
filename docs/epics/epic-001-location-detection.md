# Epic 001: Location Detection & Manual Entry

**Epic ID**: EPIC-001
**Status**: ✅ Complete
**Priority**: P0 (Critical)
**Created**: 2026-01-29
**Completed**: 2026-01-29

---

## Overview

Enable the application to detect the user's current location automatically using browser geolocation API, with a fallback to manual location entry using Google Places Autocomplete.

---

## Business Value

**User Impact**: Critical - Without location, the app cannot provide nearby restaurants

**Problem Solved**:
- Automatic location detection provides frictionless experience
- Manual entry fallback ensures app works when permission denied
- Caching reduces repeated permission requests

**Success Metrics**:
- 80%+ of users successfully provide location (auto or manual)
- < 5 seconds average time to location acquisition
- < 5% location error rate

---

## User Stories

- [STORY-001](../stories/story-001-auto-location.md): Auto-detect user location
- [STORY-002](../stories/story-002-manual-location.md): Manual location entry
- [STORY-003](../stories/story-003-location-caching.md): Cache location data

---

## Technical Approach

### Implementation

1. **useGeolocation Hook**:
   - Browser Geolocation API integration
   - Permission handling
   - Error states (PERMISSION_DENIED, TIMEOUT, UNAVAILABLE)
   - SessionStorage caching (1 hour TTL)

2. **LocationInput Component**:
   - Google Places Autocomplete for address search
   - Geocoding: Address → coordinates
   - "Use My Location" button for retry
   - Clear UX for current location status

3. **Caching Strategy**:
   - Key: `foodspin_location`
   - Data: `{ lat, lng, address, timestamp }`
   - TTL: 1 hour
   - Invalidation: Manual location change

### API Dependencies

- **Browser Geolocation API**: Standard browser API
- **Google Maps JavaScript API**: For Places Autocomplete
- **Google Geocoding API**: Address → coordinates conversion

---

## Acceptance Criteria

- [x] Automatically request location permission on page load
- [x] Show loading state while detecting location
- [x] Cache location for 1 hour in sessionStorage
- [x] Display current location status to user
- [x] Provide "Change location" option
- [x] Handle permission denied gracefully
- [x] Show manual entry form when auto-detection fails
- [x] Autocomplete suggestions work for global addresses
- [x] Convert selected address to coordinates
- [x] "Use My Location" button retries auto-detection
- [x] Clear error messages for location failures

---

## Out of Scope

- IP-based location fallback
- Geofencing or region restrictions
- Location history tracking
- Custom map interface for location selection

---

## Dependencies

**Technical**:
- Google Maps JavaScript API key (client-side)
- HTTPS required for Geolocation API

**Other Epics**:
- None (foundational feature)

---

## Risks & Mitigations

**Risk 1: Users deny location permission**
- **Impact**: High (cannot use app without location)
- **Mitigation**: Prominent manual entry fallback, clear messaging

**Risk 2: Geolocation timeout in poor connectivity**
- **Impact**: Medium (frustrating UX)
- **Mitigation**: 10-second timeout, graceful fallback

**Risk 3**: Inaccurate geolocation
- **Impact**: Low (nearby restaurants still relevant)
- **Mitigation**: Manual entry option available

---

## Implementation Notes

### Files Created

- `lib/hooks/useGeolocation.ts` - Location detection hook
- `components/LocationInput.tsx` - Manual entry component
- `types/google-maps.d.ts` - TypeScript definitions

### Key Decisions

1. **1-hour cache TTL**: Balance freshness with UX (avoid repeated permission requests)
2. **SessionStorage vs. localStorage**: Session-only to respect privacy
3. **Manual entry as fallback**: Not primary option (auto-detection preferred)
4. **Global address support**: No region restrictions

---

## Testing

### Test Cases

1. **Happy Path**: User grants permission → location detected → cached
2. **Permission Denied**: Show manual entry form immediately
3. **Timeout**: Graceful fallback after 10 seconds
4. **Manual Entry**: Search autocomplete → select → geocode → success
5. **Cache Hit**: Return cached location, skip API call
6. **Cache Expired**: Re-request location after 1 hour

### Manual Testing Checklist

- [x] Chrome (Mac): Location permission flow
- [x] Safari (iOS): Location permission flow
- [x] Chrome (Android): Location permission flow
- [x] Permission denied: Manual entry appears
- [x] Manual entry: Autocomplete works globally
- [x] "Use My Location": Retriggers permission request
- [x] Cache: Location persists across page refreshes
- [x] Cache expiry: Location re-requested after 1 hour

---

## Completion Checklist

- [x] All user stories implemented
- [x] Acceptance criteria met
- [x] Manual testing completed
- [x] No TypeScript errors
- [x] No ESLint warnings
- [x] Documentation updated

---

**Epic Status**: ✅ Complete - All functionality implemented and tested

*Part of BMAD methodology documentation. See [BMAD_PROCESS.md](../BMAD_PROCESS.md) for full development workflow.*
