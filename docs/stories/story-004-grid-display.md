# User Story 004: Display Restaurants in Grid

**Story ID**: STORY-004
**Epic**: [EPIC-002](../epics/epic-002-grid-spinner.md) - Grid-Based Restaurant Selection
**Status**: ✅ Complete
**Priority**: P0 (Critical)
**Points**: 8
**Created**: 2026-01-29
**Completed**: 2026-01-29

---

## User Story

**As a** user who wants to choose a restaurant
**I want** to see 6 nearby options with photos in a grid layout
**So that** I can visually assess my choices before spinning

---

## Acceptance Criteria

### Must Have

- [x] Display exactly 6 restaurants at a time
- [x] Show restaurant photo (from Google Places API)
- [x] Display restaurant name overlaid on photo
- [x] Show cuisine types below name
- [x] Responsive grid layout: 3×2 desktop, 2×3 mobile
- [x] "Different Options" button shows next 6 restaurants
- [x] Rotate through all available restaurants (12+)
- [x] Use Next.js Image component for optimisation
- [x] Handle missing photos gracefully
- [x] WCAG AA colour contrast for text on images

### Should Have

- [x] Photos fill card background (object-fit: cover)
- [x] Gradient overlay for text readability
- [x] Rounded corners (border-radius: 16px)
- [x] Subtle hover effect on desktop
- [x] Grid gap for visual separation

### Nice to Have

- [ ] Lazy load images below fold (future optimisation)
- [ ] Skeleton loading state while images load
- [ ] Smooth fade transition when changing options
- [ ] "Shuffle" animation when clicking "Different Options"

---

## User Flow

```
1. Page loads with user location
   ↓
2. Fetch 12+ restaurants from API
   ↓
3. Shuffle restaurant array randomly
   ↓
4. Display first 6 in grid (startIndex = 0)
   ↓
5. User clicks "Different Options"
   ↓
6. Increment startIndex by 6
   ↓
7. Display next 6 restaurants (startIndex = 6)
   ↓
8. If startIndex >= totalRestaurants, wrap to 0
   ↓
9. Repeat steps 5-8 indefinitely
```

---

## Technical Implementation

### Component: GridSpinner.tsx

**State Management**:
```typescript
const [shuffledRestaurants, setShuffledRestaurants] = useState<Restaurant[]>([]);
const [startIndex, setStartIndex] = useState(0);

const displayedRestaurants = shuffledRestaurants.slice(
  startIndex,
  startIndex + 6
);
```

**Shuffle Logic** (Fisher-Yates):
```typescript
const shuffleArray = (array: Restaurant[]) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};
```

**Rotation Logic**:
```typescript
const handleDifferentOptions = () => {
  const newStartIndex = startIndex + 6;
  if (newStartIndex >= shuffledRestaurants.length) {
    setStartIndex(0); // Wrap around
  } else {
    setStartIndex(newStartIndex);
  }
};
```

---

## UI/UX Specifications

### Grid Layout

**Desktop (≥ 1024px)**: 3 columns × 2 rows
```
┌───────┬───────┬───────┐
│   1   │   2   │   3   │
├───────┼───────┼───────┤
│   4   │   5   │   6   │
└───────┴───────┴───────┘
```

**Mobile (< 640px)**: 2 columns × 3 rows
```
┌───────┬───────┐
│   1   │   2   │
├───────┼───────┤
│   3   │   4   │
├───────┼───────┤
│   5   │   6   │
└───────┴───────┘
```

### Grid Item Design

**Structure**:
```
┌─────────────────────────────┐
│                             │ ← Restaurant photo (background)
│                             │
│                             │
│                             │
│    ╔════════════════════╗  │ ← Gradient overlay
│    ║ Pizza Palace        ║  │   (dark at bottom)
│    ║ Italian, Pizza      ║  │
│    ╚════════════════════╝  │
└─────────────────────────────┘
```

**Styling**:
```css
.grid-item {
  aspect-ratio: 4 / 3;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  position: relative;
}

.grid-item:hover {
  transform: scale(1.02);
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.15);
}

.gradient-overlay {
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.7),
    rgba(0, 0, 0, 0.3),
    transparent
  );
}
```

**Text Styling**:
- Name: `text-lg font-bold text-white` with 2-layer text shadow
- Cuisine: `text-sm text-white/90`

### "Different Options" Button

**Placement**: Above grid, aligned left

**Styling**:
```
┌─────────────────────┐
│ Different Options   │
└─────────────────────┘
```
- Background: White
- Border: 2px solid gray-300
- Padding: px-6 py-3
- Rounded: rounded-lg
- Hover: gray-50 background

---

## Responsive Behaviour

### Breakpoints

**Mobile** (< 640px):
- Grid: `grid-cols-2`
- Gap: `gap-4`
- Font size: Slightly smaller
- Padding: Reduced

**Tablet** (640px - 1023px):
- Grid: `grid-cols-3`
- Gap: `gap-6`
- Standard font sizes

**Desktop** (≥ 1024px):
- Grid: `grid-cols-3`
- Gap: `gap-6`
- Hover effects enabled
- Maximum card width: 300px

---

## Image Handling

### Next.js Image Component

**Usage**:
```tsx
<Image
  src={restaurant.photoUrl || '/placeholder.jpg'}
  alt={restaurant.name}
  fill
  style={{ objectFit: 'cover' }}
  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
/>
```

**Benefits**:
- Automatic WebP conversion
- Responsive images (srcset)
- Lazy loading (below fold)
- Optimised file sizes
- Blur placeholder

### Photo URL Construction

**Google Places Photo API**:
```typescript
const photoUrl = restaurant.photos?.[0]?.photo_reference
  ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${restaurant.photos[0].photo_reference}&key=${API_KEY}`
  : null;
```

**Fallback**: If no photo, use placeholder image or colour gradient

---

## Accessibility

### WCAG AA Compliance

**Text on Images**:
- White text on dark gradient: 7:1+ contrast ✅
- Text shadow improves readability further

**Keyboard Navigation**:
- Grid items not focusable (not interactive yet)
- "Different Options" button keyboard accessible
- Focus ring visible

**Screen Readers**:
```html
<div role="region" aria-label="Restaurant selection grid">
  <div aria-label="{restaurant.name}, {cuisineTypes}">
    <!-- Grid item content -->
  </div>
</div>
```

---

## Test Cases

### Manual Testing

1. **Grid Display**:
   - ✅ Shows 6 restaurants
   - ✅ Photos displayed correctly
   - ✅ Names and cuisines visible
   - ✅ Text readable on all photos

2. **Responsive Layout**:
   - ✅ 3×2 grid on desktop (1920px)
   - ✅ 3×2 grid on tablet (1024px)
   - ✅ 2×3 grid on mobile (375px)
   - ✅ Proper gaps and padding

3. **Different Options**:
   - ✅ Clicking shows next 6 restaurants
   - ✅ Wraps to beginning after last set
   - ✅ Can cycle through all restaurants

4. **Image Handling**:
   - ✅ Photos load correctly
   - ✅ Placeholder shown if no photo
   - ✅ No layout shift during image load
   - ✅ Images optimised (WebP format)

5. **Hover Effects** (Desktop):
   - ✅ Subtle scale on hover
   - ✅ Shadow increases
   - ✅ Smooth transition

### Edge Cases

- **No Photos**: All restaurants missing photos → Show placeholders
- **Long Names**: Very long restaurant name → Truncate with ellipsis
- **Single Cuisine**: Only one cuisine type → Display normally
- **Many Cuisines**: 5+ cuisine types → Show first 3 only
- **Exactly 6 Restaurants**: Only 6 total → "Different Options" disabled or loops

---

## Performance Considerations

### Image Optimisation

**Metrics**:
- First image load: < 500ms (cached on subsequent views)
- Cumulative Layout Shift (CLS): < 0.1 (aspect-ratio prevents shift)
- Largest Contentful Paint (LCP): < 2.5s

**Optimisations**:
- Request 400px width from Google (sufficient for grid)
- Next.js automatic compression
- WebP format (smaller file size)
- Lazy load below fold (future)

### Rendering Performance

- No unnecessary re-renders (memoisation)
- Efficient state updates (minimal state)
- CSS transitions (GPU-accelerated)

---

## Dependencies

### External

- Google Places API (photo URLs)
- Next.js Image component

### Internal

- Restaurant data from [STORY-006](./story-006-api-integration.md)
- useRestaurants hook

---

## Definition of Done

- [x] GridSpinner component created
- [x] 6 restaurants displayed in responsive grid
- [x] Restaurant photos from Google Places
- [x] Names and cuisine types overlaid
- [x] "Different Options" button rotates through restaurants
- [x] Next.js Image optimisation implemented
- [x] Responsive design tested (mobile, tablet, desktop)
- [x] Accessibility verified (WCAG AA)
- [x] Hover states on desktop
- [x] No layout shift during image load
- [x] TypeScript types defined
- [x] No ESLint warnings
- [x] Code reviewed and merged

---

## Related Stories

- [STORY-005](./story-005-spin-animation.md): Random selection animation
- [STORY-006](./story-006-api-integration.md): Restaurant data fetching

---

**Story Status**: ✅ Complete - Beautiful, responsive grid with optimised images

*Part of BMAD methodology documentation. See [BMAD_PROCESS.md](../BMAD_PROCESS.md) for full development workflow.*
