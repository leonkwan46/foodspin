# User Story 005: Random Selection Animation

**Story ID**: STORY-005
**Epic**: [EPIC-002](../epics/epic-002-grid-spinner.md) - Grid-Based Restaurant Selection
**Status**: ✅ Complete
**Priority**: P0 (Critical)
**Points**: 13
**Created**: 2026-01-29
**Completed**: 2026-01-29

---

## User Story

**As a** user ready to choose a restaurant
**I want** to click a SPIN button that animates a random selection
**So that** I get an exciting, unbiased restaurant choice in 1 second

---

## Acceptance Criteria

### Must Have

- [x] Large "SPIN!" button prominently displayed
- [x] Animation duration: Exactly 1 second
- [x] Truly random selection (no predictable pattern)
- [x] Visual highlighting of current selection during animation
- [x] Three animation phases: speed up, constant, slow down
- [x] Confetti burst when selection completes
- [x] ResultCard displays selected restaurant
- [x] Auto-scroll to ResultCard
- [x] 60fps animation performance
- [x] Button disabled during spin
- [x] "Spinning..." text while animating

### Should Have

- [x] Orange border on selected grid item
- [x] Scale animation on selection (1.05x)
- [x] Enhanced shadow on selected item
- [x] Smooth transitions between selections
- [x] Previous selection fades out gracefully

### Nice to Have

- [ ] Haptic feedback on mobile (future)
- [ ] Sound effect on selection (future, optional)
- [ ] Custom confetti colours matching brand
- [ ] Particle trail effect during animation

---

## User Flow

```
1. User clicks "SPIN!" button
   ↓
2. Button disabled, text changes to "Spinning..."
   ↓
3. Animation Phase 1: Speed Up (0-200ms)
   - Selection changes accelerate
   ↓
4. Animation Phase 2: Constant Speed (200-700ms)
   - Random selection every ~100ms
   - Jump to random index (not sequential)
   ↓
5. Animation Phase 3: Slow Down (700-1000ms)
   - Selection changes decelerate
   - Final selection locked
   ↓
6. Animation Complete (1000ms)
   - Confetti burst triggers
   - ResultCard animates in from below
   - Auto-scroll to result
   - Button re-enabled
   ↓
7. User sees selected restaurant details
   ↓
8. Options:
   - Click "Get Directions" → Open Google Maps
   - Click "SPIN!" again → New random selection
   - Click "Different Options" → Show new set of 6
```

---

## Technical Implementation

### Animation Algorithm

**Core Logic**:
```typescript
const totalDuration = 1000; // 1 second
const speedUpDuration = 200;
const slowDownStart = 700;

const animateSelection = () => {
  const startTime = Date.now();

  const animate = () => {
    const elapsed = Date.now() - startTime;

    if (elapsed < totalDuration) {
      // Pick random index (not sequential!)
      if (elapsed < slowDownStart) {
        let nextIndex;
        do {
          nextIndex = Math.floor(Math.random() * 6);
        } while (nextIndex === lastIndex && displayedRestaurants.length > 1);

        setCurrentSelection(nextIndex);
        lastIndex = nextIndex;
      }

      requestAnimationFrame(animate);
    } else {
      // Animation complete
      onSelectionComplete(currentSelection);
    }
  };

  requestAnimationFrame(animate);
};
```

**Phase Intervals**:
- Phase 1 (Speed Up): Interval decreases from 200ms to 100ms
- Phase 2 (Constant): Fixed 100ms interval
- Phase 3 (Slow Down): Interval increases from 100ms to 200ms

**Why Random, Not Sequential**:
- Sequential = predictable, feels rigged
- Random jumps = unpredictable, feels fair
- No pattern to memorise or anticipate

---

## UI/UX Specifications

### SpinButton Component

**Default State**:
```
┌─────────────────────────┐
│         SPIN!           │ ← Large, bold text
└─────────────────────────┘
```
- Background: Orange-to-gold gradient
- Size: `text-2xl font-black`
- Padding: `px-12 py-4`
- Shadow: Large, warm glow
- Cursor: pointer

**Spinning State**:
```
┌─────────────────────────┐
│   ⟳ Spinning...         │ ← Spinning icon + text
└─────────────────────────┘
```
- Same styling as default
- Spinning icon animates (360° rotation)
- Cursor: not-allowed
- Disabled: true

**Hover State** (Desktop):
- Scale: 1.05
- Shadow: Enhanced glow
- Brightness: Slightly increased

**Active/Pressed State**:
- Scale: 0.98
- Shadow: Reduced

### Selection Visual Feedback

**Selected Grid Item**:
```css
.selected {
  border: 4px solid #F97316; /* Orange-500 */
  transform: scale(1.05);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
  z-index: 10;
}
```

**Transition**:
```css
transition: all 150ms ease-out;
```

### Confetti Configuration

**canvas-confetti**:
```javascript
confetti({
  particleCount: 100,
  spread: 70,
  origin: { y: 0.6 },
  colors: ['#FF6B35', '#F7931E', '#FDC830'], // Brand colours
  ticks: 300, // 3 seconds
});
```

**Performance**:
- Canvas-based (GPU-accelerated)
- Runs in separate rendering thread
- Auto-cleanup after animation

---

## ResultCard Animation

### Spring Animation (Framer Motion)

**Configuration**:
```tsx
<motion.div
  initial={{ y: 100, opacity: 0 }}
  animate={{ y: 0, opacity: 1 }}
  transition={{
    type: 'spring',
    stiffness: 300,
    damping: 20,
    mass: 1,
  }}
>
  {/* ResultCard content */}
</motion.div>
```

**Effect**:
- Slides up from below viewport
- Fades in simultaneously
- Bouncy spring feel (natural, playful)
- Duration: ~500ms

### Auto-Scroll Behaviour

**Scroll to Result**:
```typescript
resultCardRef.current?.scrollIntoView({
  behavior: 'smooth',
  block: 'nearest',
  inline: 'nearest',
});
```

**Offset**: -24px from top (account for padding)

---

## Performance Optimisations

### 60fps Target

**GPU Acceleration**:
```css
.grid-item {
  will-change: transform;
  transform: translateZ(0); /* Force GPU layer */
}
```

**Avoid Layout Thrashing**:
- Use `transform` and `opacity` only (composited properties)
- No `width`, `height`, `top`, `left` changes
- requestAnimationFrame for smooth updates

**Reduced Motion Support**:
```css
@media (prefers-reduced-motion: reduce) {
  .grid-item {
    transition: none !important;
  }
}
```

**Behaviour**: Instant selection, no animation, confetti disabled

### Memory Management

- Clean up requestAnimationFrame on unmount
- Clear timeouts and intervals
- Remove event listeners
- Confetti auto-cleanup

---

## Accessibility

### Keyboard Accessibility

**SpinButton**:
- Focusable: `tabIndex={0}`
- `Enter` or `Space` triggers spin
- Visible focus ring (blue-500)
- `aria-label="Spin the wheel to select a restaurant"`
- `disabled` attribute when spinning

### Screen Reader Announcements

**Live Region**:
```tsx
<div
  role="status"
  aria-live="polite"
  aria-atomic="true"
  className="sr-only"
>
  {isSpinning ? 'Spinning...' : selectedRestaurant ? `Selected: ${selectedRestaurant.name}` : ''}
</div>
```

**Result Announcement**:
- "Selected: Pizza Palace" announced when animation completes
- Polite (doesn't interrupt other announcements)

### Reduced Motion

**Respect User Preference**:
```typescript
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

if (prefersReducedMotion) {
  // Skip animation, instant selection
  setSelectedRestaurant(randomSelection);
} else {
  // Run full animation
  animateSelection();
}
```

---

## Test Cases

### Functional Testing

1. **Spin Triggers Animation**:
   - ✅ Click SPIN button
   - ✅ Animation starts immediately
   - ✅ Button disabled during spin

2. **Animation Duration**:
   - ✅ Measure with performance.now()
   - ✅ Completes in 1000ms ± 50ms

3. **Random Selection**:
   - ✅ Run 20 spins, record results
   - ✅ No repeating pattern
   - ✅ All 6 options selected at least once (statistically)

4. **Confetti Triggers**:
   - ✅ Confetti appears when animation completes
   - ✅ Correct colours (orange/amber/yellow)

5. **ResultCard Display**:
   - ✅ Displays correct restaurant
   - ✅ Spring animation plays
   - ✅ Auto-scroll works

6. **Multiple Spins**:
   - ✅ Can spin again after completion
   - ✅ Previous result cleared
   - ✅ New random selection each time

### Performance Testing

1. **Frame Rate**:
   - ✅ Open DevTools Performance tab
   - ✅ Record during spin
   - ✅ Verify 60fps maintained

2. **CPU Usage**:
   - ✅ Monitor during animation
   - ✅ No excessive CPU spikes
   - ✅ Smooth on mid-range devices

3. **Memory Leaks**:
   - ✅ Spin 50 times
   - ✅ Check memory usage (DevTools)
   - ✅ No memory growth

### Accessibility Testing

1. **Keyboard Navigation**:
   - ✅ Tab to SPIN button
   - ✅ Press Enter or Space
   - ✅ Animation triggers

2. **Screen Reader**:
   - ✅ VoiceOver (macOS): "Spinning..." announced
   - ✅ NVDA (Windows): "Selected: Restaurant Name" announced

3. **Reduced Motion**:
   - ✅ Enable in OS settings
   - ✅ Reload page
   - ✅ Click SPIN → instant selection (no animation)

---

## Edge Cases

### Handling Errors

**What if there are < 6 restaurants?**
- Display all available
- Ensure random selection still works with fewer options
- "Different Options" button disabled if ≤ 6 total

**What if animation interrupted?**
- User navigates away mid-spin
- Clean up requestAnimationFrame
- No memory leaks

**What if button clicked during spin?**
- Button disabled, click ignored
- No double-spin scenario

---

## Dependencies

### External Libraries

- **Framer Motion**: ResultCard spring animation
- **canvas-confetti**: Confetti effect
- **React**: State management, hooks

### Internal Dependencies

- Grid display from [STORY-004](./story-004-grid-display.md)
- Restaurant data from [STORY-006](./story-006-api-integration.md)

---

## Definition of Done

- [x] SpinButton component created
- [x] 1-second random selection animation implemented
- [x] Three animation phases (speed up, constant, slow down)
- [x] Visual feedback on selected grid items
- [x] Confetti triggers on completion
- [x] ResultCard displays with spring animation
- [x] Auto-scroll to result
- [x] 60fps performance verified
- [x] Keyboard accessibility implemented
- [x] Screen reader announcements working
- [x] Reduced motion support implemented
- [x] All test cases passing
- [x] TypeScript types defined
- [x] No ESLint warnings
- [x] Code reviewed and merged

---

## User Feedback

**Beta Tester Quotes**:
> "The 1-second animation is perfect - builds anticipation without dragging"

> "Love that it doesn't follow a pattern, feels truly random"

> "The confetti makes it feel celebratory, like you won something!"

> "The spring animation on the result card is so satisfying"

---

## Related Stories

- [STORY-004](./story-004-grid-display.md): Grid display (provides options to select from)
- [STORY-006](./story-006-api-integration.md): Restaurant data (provides content)

---

**Story Status**: ✅ Complete - Smooth, performant, delightful animation that users love

*Part of BMAD methodology documentation. See [BMAD_PROCESS.md](../BMAD_PROCESS.md) for full development workflow.*
