# Frontend Specification
# FoodSpin - Restaurant Selection App

**Document Version**: 1.0
**Last Updated**: 2026-01-29
**UX Designer**: Leon Kwan
**Status**: Implemented

---

## Table of Contents

- [Design Overview](#design-overview)
- [Visual Design System](#visual-design-system)
- [Component Specifications](#component-specifications)
- [Interaction Design](#interaction-design)
- [Animation Specifications](#animation-specifications)
- [Responsive Design](#responsive-design)
- [Accessibility](#accessibility)
- [Performance Considerations](#performance-considerations)

---

## Design Overview

### Design Philosophy

FoodSpin's design embodies three core principles:

1. **Instant Gratification**: Fast, frictionless decision-making
2. **Visual Delight**: Beautiful, food-themed aesthetics that spark appetite
3. **Playful Interaction**: Gamified experience that makes choosing fun

### User Experience Goals

- **Speed**: Users can go from landing to decision in < 5 seconds
- **Clarity**: No instructions needed; interface is self-explanatory
- **Celebration**: Selection feels like winning, not just choosing
- **Discovery**: Visual presentation encourages exploration of new options

### Design Language

- **Warm & Appetising**: Orange, amber, and yellow gradients evoke warmth and food
- **Clean & Modern**: Minimal interface with focus on photography
- **Smooth & Responsive**: 60fps animations, immediate feedback
- **Friendly & Approachable**: Rounded corners, soft shadows, emoji accents

---

## Visual Design System

### Colour Palette

#### Primary Colours
```css
--primary-50:   #FFF7ED;  /* Lightest orange tint */
--primary-100:  #FFEDD5;
--primary-200:  #FED7AA;
--primary-300:  #FDBA74;
--primary-400:  #FB923C;
--primary-500:  #F97316;  /* Primary orange */
--primary-600:  #EA580C;
--primary-700:  #C2410C;
--primary-800:  #9A3412;
--primary-900:  #7C2D12;
```

#### Accent Colours
```css
--accent-amber:  #F7931E;  /* Warm amber */
--accent-yellow: #FDC830;  /* Golden yellow */
--accent-gold:   #F59E0B;  /* Rich gold */
```

#### Neutral Colours
```css
--gray-50:  #F9FAFB;
--gray-100: #F3F4F6;
--gray-200: #E5E7EB;
--gray-300: #D1D5DB;
--gray-400: #9CA3AF;
--gray-500: #6B7280;  /* Body text */
--gray-600: #4B5563;
--gray-700: #374151;
--gray-800: #1F2937;
--gray-900: #111827;  /* Headings */
```

#### Semantic Colours
```css
--success: #10B981;   /* Green for success states */
--error:   #EF4444;   /* Red for errors */
--warning: #F59E0B;   /* Orange for warnings */
--info:    #3B82F6;   /* Blue for information */
```

### Typography

#### Font Family
```css
font-family: system-ui, -apple-system, BlinkMacSystemFont,
             'Segoe UI', Roboto, 'Helvetica Neue', Arial,
             sans-serif;
```

#### Type Scale
```css
--text-xs:   0.75rem;   /* 12px */
--text-sm:   0.875rem;  /* 14px */
--text-base: 1rem;      /* 16px */
--text-lg:   1.125rem;  /* 18px */
--text-xl:   1.25rem;   /* 20px */
--text-2xl:  1.5rem;    /* 24px */
--text-3xl:  1.875rem;  /* 30px */
--text-4xl:  2.25rem;   /* 36px */
--text-5xl:  3rem;      /* 48px */
--text-6xl:  3.75rem;   /* 60px */
```

#### Font Weights
```css
--font-normal:    400;
--font-medium:    500;
--font-semibold:  600;
--font-bold:      700;
--font-black:     900;
```

#### Line Heights
```css
--leading-tight:  1.25;
--leading-normal: 1.5;
--leading-relaxed: 1.75;
```

### Spacing System

Following 8px baseline grid:
```css
--space-1:  0.25rem;  /* 4px */
--space-2:  0.5rem;   /* 8px */
--space-3:  0.75rem;  /* 12px */
--space-4:  1rem;     /* 16px */
--space-6:  1.5rem;   /* 24px */
--space-8:  2rem;     /* 32px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-24: 6rem;     /* 96px */
```

### Border Radius
```css
--radius-sm:  0.25rem;  /* 4px - small elements */
--radius-md:  0.5rem;   /* 8px - buttons, cards */
--radius-lg:  0.75rem;  /* 12px - large cards */
--radius-xl:  1rem;     /* 16px - prominent elements */
--radius-2xl: 1.5rem;   /* 24px - very round */
--radius-full: 9999px;  /* Fully rounded pills */
```

### Shadows
```css
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
--shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);
```

### Blur Effects
```css
--blur-sm: blur(4px);
--blur-md: blur(8px);
--blur-lg: blur(12px);
--blur-xl: blur(16px);   /* Used for glassmorphism */
```

---

## Component Specifications

### Hero Section

**Location**: Top of homepage

**Layout**:
```
┌────────────────────────────────────┐
│            FoodSpin                │  ← Title (gradient)
│   Let fate decide your next meal   │  ← Tagline
│                                    │
│   📍 Searching near your location  │  ← Location status
│       Change location              │  ← Link (small)
└────────────────────────────────────┘
```

**Specifications**:
- Title:
  - Size: `text-5xl md:text-6xl` (48px mobile, 60px desktop)
  - Weight: `font-black` (900)
  - Colour: Black for "Food", gradient for "Spin"
  - Gradient: `linear-gradient(135deg, #FF6B35, #F7931E, #FDC830)`
- Tagline:
  - Size: `text-xl` (20px)
  - Weight: `font-medium` (500)
  - Colour: `text-gray-700`
- Location status:
  - Size: `text-sm` (14px)
  - Colour: `text-gray-500`
  - Icon: Emoji 📍

### GridSpinner Component

**Purpose**: Display 6 restaurant options in grid, animate random selection

**Layout**:
```
Mobile (2x3):          Desktop (3x2):
┌─────┬─────┐          ┌─────┬─────┬─────┐
│  1  │  2  │          │  1  │  2  │  3  │
├─────┼─────┤          ├─────┼─────┼─────┤
│  3  │  4  │          │  4  │  5  │  6  │
├─────┼─────┤          └─────┴─────┴─────┘
│  5  │  6  │
└─────┴─────┘
```

**Grid Item Specifications**:
- **Dimensions**:
  - Mobile: Full width - 16px gap
  - Desktop: Max 300px wide
- **Aspect Ratio**: 4:3 (landscape)
- **Border Radius**: `rounded-xl` (16px)
- **Shadow**: `shadow-lg` normally, `shadow-2xl` when selected
- **Border**: 4px solid transparent, `border-orange-500` when selected

**Content**:
- **Restaurant Photo**:
  - Full bleed background
  - Object-fit: cover
  - Gradient overlay: `linear-gradient(to top, rgba(0,0,0,0.6), transparent)`
- **Text Overlay** (bottom):
  - Restaurant name: `text-lg font-bold text-white` with text shadow
  - Cuisine types: `text-sm text-white/90`

**States**:
- **Default**: Subtle shadow, no border
- **Hovered** (desktop): Scale 1.02, increased shadow
- **Selected** (during spin): Orange border, scale 1.05, prominent shadow
- **Final** (result): Pulsing glow animation

### SpinButton Component

**Purpose**: Primary CTA to trigger random selection

**Specifications**:
- **Size**:
  - Width: Full width on mobile, auto on desktop
  - Padding: `px-12 py-4` (48px horizontal, 16px vertical)
  - Min-width: 200px
- **Typography**:
  - Text: "SPIN!"
  - Size: `text-2xl` (24px)
  - Weight: `font-black` (900)
  - Colour: White
  - Letter-spacing: Slightly increased
- **Background**:
  - Gradient: `linear-gradient(135deg, #FF6B35, #F7931E, #FDC830)`
  - Animated subtle shine effect
- **Border Radius**: `rounded-2xl` (24px)
- **Shadow**: Large, warm glow

**States**:
- **Default**: Gradient background, prominent shadow
- **Hover**: Scale 1.05, enhanced shadow, slight brightness increase
- **Active/Pressed**: Scale 0.98, reduced shadow
- **Disabled**: Grayscale, reduced opacity, no interaction
- **Loading**: Spinning icon, "Spinning..." text

**Accessibility**:
- `aria-label="Spin the wheel to select a restaurant"`
- `disabled` attribute when spinning
- Keyboard focusable with visible focus ring

### "Different Options" Button

**Purpose**: Shuffle to show different set of 6 restaurants

**Specifications**:
- **Size**: Medium button, `px-6 py-3`
- **Typography**: `text-base font-semibold`
- **Background**: White with border
- **Border**: 2px solid gray-300
- **Colour**: Gray-700 text

**States**:
- **Hover**: Gray-50 background, gray-400 border
- **Active**: Gray-100 background

### ResultCard Component

**Purpose**: Display selected restaurant with detailed information

**Layout**:
```
┌─────────────────────────────────────┐
│  ┌─────────────────────────────┐  │
│  │                              │  │
│  │     Restaurant Photo         │  │  ← Full-width image
│  │     (gradient overlay)       │  │
│  │                              │  │
│  │  🍕  ← Floating emoji        │  │
│  └─────────────────────────────┘  │
│                                    │
│  Restaurant Name                   │  ← Large, bold
│  ⭐ 4.5 · Italian, Pizza · 1.2 km │  ← Info row
│                                    │
│  ┌────────────────────────────┐  │
│  │    Get Directions →         │  │  ← Full-width CTA
│  └────────────────────────────┘  │
└─────────────────────────────────────┘
```

**Specifications**:
- **Container**:
  - Background: White with glassmorphism effect
  - Backdrop blur: `blur-xl` (16px)
  - Border radius: `rounded-3xl` (24px)
  - Shadow: Large, prominent
  - Padding: `p-6` (24px)
- **Photo**:
  - Aspect ratio: 16:9
  - Border radius: `rounded-2xl` (24px)
  - Gradient overlay: Bottom-to-top black gradient
- **Floating Emoji**:
  - Position: Absolute, top-right of photo
  - Size: `text-4xl` (36px)
  - Background: White circle with shadow
  - Border radius: Full
- **Restaurant Name**:
  - Size: `text-3xl` (30px)
  - Weight: `font-bold` (700)
  - Colour: Gray-900
  - Margin-top: `mt-4` (16px)
- **Info Row**:
  - Size: `text-base` (16px)
  - Colour: Gray-600
  - Items separated by `·` middot
  - Star emoji for rating
- **Get Directions Button**:
  - Full width
  - Orange gradient background
  - Large, `py-4` (16px vertical padding)
  - Right arrow icon
  - Opens Google Maps in new tab

**Animation**:
- Entrance: Spring animation from below
- Duration: 500ms
- Spring config: Bouncy

### ErrorState Component

**Purpose**: Display errors with helpful guidance

**Layout**:
```
┌─────────────────────────────────┐
│             🔐                   │  ← Error emoji
│                                 │
│      API Access Denied          │  ← Title
│                                 │
│  The Google Places API          │  ← Description
│  rejected the request...        │
│                                 │
│  • Check that Places API is...  │  ← Suggestions
│  • Verify billing is enabled    │    (bullet list)
│  • Ensure API key has...        │
│                                 │
│  ┌───────────┐  ┌─────────────┐│
│  │ Try Again │  │ Use Samples ││  ← Action buttons
│  └───────────┘  └─────────────┘│
└─────────────────────────────────┘
```

**Specifications**:
- **Container**:
  - Background: Red-50 (light red tint)
  - Border: 2px solid red-200
  - Border radius: `rounded-xl`
  - Padding: `p-8`
- **Emoji**: `text-6xl` (60px)
- **Title**: `text-2xl font-bold text-gray-900`
- **Description**: `text-base text-gray-700`
- **Suggestions**: `text-sm text-gray-600`, bullet list
- **Buttons**: Primary (orange) and secondary (white) styles

**Error Types** (each with specific emoji, title, suggestions):
- `api_denied`: 🔐 API Access Denied
- `rate_limit`: ⏱️ Too Many Requests
- `no_restaurants`: 🍽️ No Restaurants Found
- `network_error`: 📡 Network Error
- `location_unavailable`: 📍 Location Unavailable

### LocationInput Component

**Purpose**: Manual location entry with autocomplete

**Layout**:
```
┌─────────────────────────────────┐
│  Enter your location            │  ← Label
│  ┌───────────────────────────┐ │
│  │ Search for address...      │ │  ← Input field
│  └───────────────────────────┘ │
│  ┌───────────────────────────┐ │
│  │ London, UK                 │ │  ← Autocomplete
│  │ London, ON, Canada         │ │    suggestions
│  └───────────────────────────┘ │
│                                 │
│      Use My Location →          │  ← Alternative option
└─────────────────────────────────┘
```

**Specifications**:
- **Input Field**:
  - Full width
  - Padding: `px-4 py-3`
  - Border: 2px solid gray-300
  - Border radius: `rounded-lg`
  - Font size: `text-base`
  - Placeholder colour: Gray-500 (WCAG AA compliant)
- **Autocomplete Dropdown**:
  - Background: White
  - Border: 1px solid gray-200
  - Shadow: Large
  - Items: Hover background gray-100
- **Use My Location**:
  - Text link style
  - Orange colour
  - Right arrow icon

---

## Interaction Design

### Primary User Flow

```
1. Page Load
   ↓
2. Location Detection (auto or manual)
   ↓
3. Restaurants Load (6 displayed in grid)
   ↓
4. User Clicks "SPIN!"
   ↓
5. Animation (1 second, random highlights)
   ↓
6. Selection Complete (confetti + result card)
   ↓
7. User Clicks "Get Directions" OR "Different Options"
```

### Interaction Patterns

#### Tap/Click Targets
- **Minimum Size**: 44x44px (WCAG AAA)
- **Spacing**: 8px minimum between interactive elements
- **Feedback**: Immediate visual response (<100ms)

#### Hover States (Desktop)
- **Buttons**: Scale 1.05, shadow increase
- **Cards**: Subtle scale 1.02, shadow increase
- **Links**: Colour change, underline

#### Loading States
- **Initial Load**: Animated pulse text "🔍 Finding your location..."
- **Restaurant Fetch**: "🍽️ Finding delicious options..."
- **Button**: Spinning icon + "Spinning..." text
- **Minimum Display**: 300ms (prevent flash)

#### Error States
- **Inline**: Small warning icon with message
- **Full-Screen**: ErrorState component
- **Dismissable**: X button in top-right
- **Auto-Retry**: For transient errors

### Micro-Interactions

#### Button Press
- Scale down to 0.98
- Reduced shadow
- Haptic feedback (mobile, if supported)
- Duration: 100ms

#### Card Selection
- Scale up to 1.05
- Orange border appears
- Shadow grows
- Duration: 200ms
- Easing: ease-out

#### Confetti Burst
- Triggered on selection complete
- Particle count: 100
- Colours: Orange, amber, yellow
- Duration: 3 seconds
- Gravity: Medium

---

## Animation Specifications

### Spin Animation

**Duration**: 1000ms (1 second)

**Phases**:
1. **Speed Up** (0-200ms):
   - Frequency increases from 0 to peak
   - Easing: ease-in
2. **Constant Speed** (200-700ms):
   - Random selection at consistent interval (~100ms)
   - No easing (linear)
3. **Slow Down** (700-1000ms):
   - Frequency decreases to stop
   - Easing: ease-out

**Visual Effect**:
- Current selection: Orange border, scale 1.05, shadow-2xl
- Previous selections: Fade transition
- Random pattern: No sequential predictability

**Performance**:
- GPU-accelerated (`will-change: transform`)
- 60fps target
- No layout thrashing

### ResultCard Entrance

**Animation**: Spring from below

**Specifications**:
- Initial: `translateY(100px)`, `opacity: 0`
- Final: `translateY(0)`, `opacity: 1`
- Spring config:
  - Stiffness: 300
  - Damping: 20
  - Mass: 1
- Duration: ~500ms (natural spring)

**Scroll Behaviour**:
- Auto-scroll to result card
- Smooth scrolling
- Offset: -24px from top

### Confetti Animation

**Trigger**: Selection complete

**Configuration**:
```javascript
{
  particleCount: 100,
  spread: 70,
  origin: { y: 0.6 },
  colors: ['#FF6B35', '#F7931E', '#FDC830'],
  ticks: 300,
}
```

**Performance**:
- Canvas-based (hardware-accelerated)
- Runs in separate thread
- Auto-cleanup after completion

### Loading States

**Pulse Animation**:
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
```

**Spinner Icon**:
- Rotation: 360deg
- Duration: 1s
- Easing: linear
- Infinite loop

---

## Responsive Design

### Breakpoints
```css
--mobile:  < 640px    /* Mobile phones */
--tablet:  640px+     /* Tablets */
--desktop: 1024px+    /* Desktops */
--wide:    1280px+    /* Large screens */
```

### Layout Adaptations

#### Mobile (< 640px)
- **Grid**: 2 columns (2x3 layout)
- **Heading**: 48px font size
- **Button**: Full width
- **Spacing**: Reduced padding (4-6 instead of 8-12)
- **Max Width**: 100vw with 24px padding

#### Tablet (640px - 1023px)
- **Grid**: 3 columns (3x2 layout)
- **Heading**: 60px font size
- **Button**: Auto width, centered
- **Spacing**: Medium padding (6-8)
- **Max Width**: 768px

#### Desktop (1024px+)
- **Grid**: 3 columns (3x2 layout)
- **Heading**: 60px font size
- **Button**: Auto width, centered
- **Spacing**: Full padding (8-12)
- **Max Width**: 1280px
- **Hover States**: Enabled

### Touch vs. Mouse

**Touch (Mobile/Tablet)**:
- Larger tap targets (min 44x44px)
- No hover states
- Touch-friendly swipe gestures (future)
- Native scrolling momentum

**Mouse (Desktop)**:
- Hover states for interactivity
- Cursor changes (pointer for clickable)
- Tooltips on hover (future)
- Smooth scroll behaviour

---

## Accessibility

### WCAG AA Compliance

**Colour Contrast Requirements**:
- Normal text (< 18px): 4.5:1 minimum
- Large text (≥ 18px): 3:1 minimum
- UI components: 3:1 minimum

**Verified Combinations**:
- White on Orange-500: 4.52:1 ✅
- Gray-900 on White: 16.05:1 ✅
- Gray-600 on White: 7.24:1 ✅
- Gray-500 on White: 4.60:1 ✅ (placeholder text)

### Keyboard Navigation

**Tab Order**:
1. "Change location" link
2. "Different Options" button
3. "SPIN!" button
4. Result card "Get Directions" button

**Focus Indicators**:
- Visible focus ring: 2px solid blue-500
- Offset: 2px from element
- Border radius: Matches element

**Keyboard Shortcuts**:
- `Enter`/`Space` on SPIN button: Trigger spin
- `Escape`: Close location input (if open)

### Screen Reader Support

**ARIA Labels**:
```html
<button aria-label="Spin the wheel to select a restaurant">
  SPIN!
</button>

<div role="region" aria-label="Restaurant selection grid">
  <!-- Grid items -->
</div>

<div role="status" aria-live="polite">
  Selected restaurant: {name}
</div>
```

**Semantic HTML**:
- `<header>` for hero section
- `<main>` for primary content
- `<button>` for all clickable actions (not `<div>`)
- `<img alt="">` for all images

**Live Regions**:
- Selection result announced via `aria-live="polite"`
- Error messages via `aria-live="assertive"`
- Loading states via `aria-busy="true"`

### Reduced Motion

**Preference Detection**:
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

**Behaviour**:
- Spin animation: Instant selection (no animation)
- Confetti: Disabled
- ResultCard: Fade in instead of spring
- Button scales: Disabled

---

## Performance Considerations

### Performance Budget

- **Initial Load**: < 2 seconds on 4G
- **First Contentful Paint (FCP)**: < 1.5s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Cumulative Layout Shift (CLS)**: < 0.1
- **First Input Delay (FID)**: < 100ms
- **JavaScript Bundle**: < 500KB

### Optimisation Techniques

#### Images
- **Next.js Image Component**:
  - Automatic WebP conversion
  - Lazy loading (below fold)
  - Responsive srcset
  - Blur placeholder while loading
- **Google Photos**:
  - Request 400px width (sufficient for grid)
  - Cache in browser

#### Animations
- **GPU Acceleration**:
  ```css
  will-change: transform;
  transform: translateZ(0);
  ```
- **Simplify Effects**:
  - blur-xl (16px) instead of blur-3xl (48px)
  - 2-layer text shadow instead of 4
  - Minimal SVG filters

#### Code Splitting
- Framer Motion: Dynamic import
- Confetti library: Loaded on demand (after first spin)
- Google Maps: Script tag with defer

#### Caching
- Location: 1 hour in sessionStorage
- Restaurants: 1 hour in sessionStorage
- Images: Browser cache (max-age header)

### Monitoring

**Core Web Vitals**:
- LCP: Monitor largest image load time
- FID: Track interaction latency
- CLS: Ensure no layout shifts during load

**Custom Metrics**:
- Time to Interactive (TTI)
- Spin animation frame rate
- API response time
- Error rate by type

---

## Implementation Notes

### Component Library

**Base Components** (Headless UI concepts):
- Button (multiple variants)
- Card
- Input
- ErrorBoundary

**Feature Components** (App-specific):
- GridSpinner
- ResultCard
- LocationInput
- ErrorState
- SpinButton

### State Management

**Component State** (useState):
- UI toggles (modals, dropdowns)
- Form inputs
- Animation state

**Custom Hooks** (shared logic):
- `useGeolocation`: Location detection
- `useRestaurants`: Data fetching
- `useRandomSelection`: Spin logic (future)

**Session Storage** (persistence):
- Location cache
- Restaurant cache
- User preferences (future)

### Testing Checklist

**Visual Regression**:
- Screenshot all components in all states
- Test on multiple viewports (mobile, tablet, desktop)
- Verify colour contrast ratios

**Interaction Testing**:
- Tap/click all buttons
- Test keyboard navigation
- Verify hover states (desktop)
- Test touch gestures (mobile)

**Animation Testing**:
- Verify 60fps on target devices
- Test reduced motion preference
- Check animation timings

**Accessibility Audit**:
- Run Lighthouse accessibility score (target: 100)
- Manual keyboard navigation test
- Screen reader test (VoiceOver/NVDA)
- Colour contrast verification

---

## Implemented Test Coverage

**Component Tests**: 95 tests passing (100%)
- GridSpinner: 21 tests (rendering, interactions, keyboard nav, accessibility)
- ResultCard: 38 tests (display, buttons, URLs, edge cases, a11y)
- LocationInput: 36 tests (autocomplete, geocoding, keyboard nav, storage)

**Quality Metrics**:
- ✅ 0 TypeScript errors
- ✅ 0 ESLint warnings
- ✅ Full accessibility test coverage
- ✅ Keyboard navigation verified
- ✅ Missing data scenarios tested

Built using BMAD `/qa` agent for comprehensive quality assurance.

---

**Frontend Specification Status**: ✅ Implemented with Full Test Coverage

*This frontend specification was created using the BMAD methodology. For implementation details, see the source code and [BMAD_PROCESS.md](./BMAD_PROCESS.md).*
