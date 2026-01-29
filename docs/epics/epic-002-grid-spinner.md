# Epic 002: Grid-Based Restaurant Selection

**Epic ID**: EPIC-002
**Status**: ✅ Complete
**Priority**: P0 (Critical)
**Created**: 2026-01-29
**Completed**: 2026-01-29

---

## Overview

Display 6 nearby restaurants in a 3×2 grid layout with photos, then randomly select one through an engaging 1-second animation. This is the core feature that differentiates FoodSpin from traditional restaurant apps.

---

## Business Value

**User Impact**: Critical - This is the primary feature users engage with

**Problem Solved**:
- Eliminates decision paralysis with quick random selection
- Visual presentation with photos makes options appealing
- Fast 1-second animation maintains momentum
- "Different Options" button provides escape hatch

**Success Metrics**:
- 90%+ of users complete at least one spin per session
- Average 2-3 spins per session (exploring options)
- 60fps animation performance on all target devices
- < 1% animation error rate

---

## User Stories

- [STORY-004](../stories/story-004-grid-display.md): Display restaurants in grid
- [STORY-005](../stories/story-005-spin-animation.md): Random selection animation

---

## Technical Approach

### Implementation

1. **GridSpinner Component**:
   - Displays 6 restaurants from shuffled array
   - 3×2 grid on desktop, 2×3 on mobile
   - Restaurant photos from Google Places API
   - "Different Options" button rotates through results
   - SPIN button triggers animation

2. **Random Selection Algorithm**:
   - Truly random (not sequential pattern)
   - 3 animation phases: speed up, constant, slow down
   - Visual highlighting of current selection
   - Final selection with confetti celebration

3. **ResultCard Display**:
   - Auto-scroll to result
   - Spring animation entrance
   - Restaurant details: photo, name, rating, cuisine, distance
   - "Get Directions" CTA to Google Maps

### Animation Specifications

**Total Duration**: 1000ms (1 second)

**Phases**:
1. Speed Up (0-200ms): Accelerating selection changes
2. Constant (200-700ms): Steady random jumps
3. Slow Down (700-1000ms): Decelerating to final selection

**Performance**:
- GPU-accelerated transforms
- `will-change: transform` on grid items
- 60fps target maintained

---

## Acceptance Criteria

- [x] Display 6 restaurants in grid layout
- [x] Show restaurant photos from Google Places
- [x] Display name and cuisine types on each card
- [x] Responsive grid: 3×2 desktop, 2×3 mobile
- [x] "SPIN!" button triggers animation
- [x] Animation duration: 1 second exactly
- [x] Random selection algorithm (non-sequential)
- [x] Visual highlighting during animation
- [x] Confetti burst on selection complete
- [x] ResultCard displays with spring animation
- [x] Auto-scroll to result card
- [x] "Different Options" button rotates through restaurants
- [x] "Get Directions" opens Google Maps
- [x] 60fps animation performance
- [x] Works on mobile and desktop

---

## Out of Scope

- User-controlled wheel spin (drag/flick gesture)
- Custom restaurant selection (favourites)
- Animation speed settings
- Multiple simultaneous spins
- Undo last spin
- Spin history tracking

---

## Dependencies

**Technical**:
- Framer Motion library for animations
- canvas-confetti library for celebration effect
- Restaurant data from EPIC-003

**Other Epics**:
- [EPIC-003](./epic-003-google-places.md): Google Places API integration (provides restaurant data)
- [EPIC-001](./epic-001-location-detection.md): Location detection (provides coordinates)

---

## Risks & Mitigations

**Risk 1: Animation performance on low-end mobile**
- **Impact**: Medium (poor UX on older devices)
- **Mitigation**: GPU acceleration, simplified animations, reduce blur effects

**Risk 2: Restaurant photos not available**
- **Impact**: Low (less appealing but functional)
- **Mitigation**: Fallback placeholder images

**Risk 3: Confetti causing performance drop**
- **Impact**: Low (momentary lag acceptable)
- **Mitigation**: Reduce particle count, use canvas (hardware-accelerated)

---

## Design Evolution

### Original Design: Spinning Wheel

Initially planned as a traditional spinning wheel interface with 8-12 segments.

**Why Changed**:
- Grid layout more scalable responsive design
- Photos more prominent in grid than wheel segments
- Simpler implementation
- Better performance (fewer DOM manipulations)

### Final Design: Grid with Random Animation

**Benefits**:
- Larger restaurant photos (better visual appeal)
- Easier to read restaurant names
- Mobile-friendly layout
- Faster animation (1 second vs. 3-5 seconds)

---

## Implementation Notes

### Files Created

- `components/GridSpinner.tsx` - Main feature component
- `components/SpinButton.tsx` - Spin trigger button
- `components/ResultCard.tsx` - Result display

### Key Algorithms

**Random Selection Logic**:
```typescript
// Truly random: pick different index than last
do {
  nextIndex = Math.floor(Math.random() * 6);
} while (nextIndex === lastIndex && displayedRestaurants.length > 1);
```

**Animation Phases**:
```typescript
const totalDuration = 1000;
const speedUpDuration = 200;
const slowDownStart = 700;

// Speed up phase: interval decreases
// Constant phase: fixed ~100ms interval
// Slow down phase: interval increases
```

### Performance Optimisations

- GPU acceleration: `willChange: 'transform'`
- Reduced blur: blur-xl instead of blur-3xl
- Simplified shadows: 2 layers instead of 4
- Confetti: Reduced particle count (100 instead of 200)

---

## Testing

### Test Cases

1. **Grid Display**: 6 restaurants shown with photos and names
2. **Responsive Layout**: 3×2 on desktop, 2×3 on mobile
3. **Spin Animation**: Completes in 1 second, random selection
4. **Confetti**: Triggers on selection complete
5. **ResultCard**: Displays with correct restaurant data
6. **Auto-Scroll**: Scrolls to result card smoothly
7. **Different Options**: Shows next 6 restaurants
8. **Get Directions**: Opens Google Maps with correct coordinates
9. **Performance**: 60fps maintained during animation
10. **Error Handling**: Graceful if no photo URL available

### Manual Testing Checklist

- [x] Animation smooth on iPhone 12
- [x] Animation smooth on Pixel 6
- [x] Animation smooth on desktop Chrome
- [x] Grid responsive on all viewports
- [x] Confetti plays correctly
- [x] Auto-scroll works on mobile Safari
- [x] "Different Options" rotates through all restaurants
- [x] "Get Directions" opens correct location
- [x] No layout shifts during animation
- [x] Performance consistent across multiple spins

---

## User Feedback

**Beta Tester Quotes**:
> "The 1-second animation is perfect - fast enough to keep momentum but slow enough to build anticipation"

> "Love that it jumps around randomly instead of spinning predictably"

> "The confetti makes it feel like you won something!"

---

## Completion Checklist

- [x] All user stories implemented
- [x] Acceptance criteria met
- [x] Manual testing completed
- [x] Performance benchmarks met (60fps)
- [x] No TypeScript errors
- [x] No ESLint warnings
- [x] Responsive design verified
- [x] Accessibility tested
- [x] Documentation updated

---

**Epic Status**: ✅ Complete - Core feature fully implemented and polished

*Part of BMAD methodology documentation. See [BMAD_PROCESS.md](../BMAD_PROCESS.md) for full development workflow.*
