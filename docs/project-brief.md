# Project Brief: FoodSpin
# Restaurant Decision App

**Document Version**: 1.0 (Initial Concept)
**Created**: 2026-01-29
**Product Manager**: Leon Kwan
**Status**: ✅ Evolved into Grid-Based Implementation

---

> **Note**: This is the original project brief that initiated FoodSpin development. The final implementation evolved from the spinning wheel concept to a grid-based selection interface based on UX research and performance considerations. See [BMAD_PROCESS.md](./BMAD_PROCESS.md) for details on how the design evolved.

---

## Executive Summary

FoodSpin is a mobile-first web application that eliminates meal decision fatigue by gamifying the restaurant selection process. The app aggregates nearby restaurants, displays their online ratings, and presents them in an engaging interface. Users simply trigger the selection and let fate (filtered by ratings and proximity) decide their next meal.

**Primary Problem**: Decision paralysis when choosing where to eat for breakfast, lunch, or dinner

**Target Market**: Urban dwellers aged 18-45 who experience daily meal decision fatigue

**Key Value Proposition**: Transform meal decision stress into a fun, quick, data-informed game

---

## Problem Statement

### Current State & Pain Points

Modern consumers face overwhelming choice when deciding where to eat. With dozens to hundreds of nearby restaurants, food apps that require endless scrolling, and analysis paralysis from comparing options, the simple question "what should I eat?" becomes a time-consuming cognitive burden that happens 2-3 times daily.

**Impact of the Problem**:
- Average person spends 15-30 minutes daily deciding what to eat
- Decision fatigue leads to eating the same places repeatedly or unhealthy default choices
- Couples and groups waste time debating and negotiating food choices
- Opportunity to discover new local eateries is lost due to overwhelming options

### Why Existing Solutions Fall Short

Current food apps (Yelp, Google Maps, DoorDash, etc.) exacerbate the problem by:
- Presenting too many options without simplification
- Requiring active browsing and comparison
- Focusing on delivery rather than decision-making
- Lacking gamification or fun factor

Random restaurant picker apps exist but typically lack:
- Real-time location awareness
- Quality filtering via ratings
- Engaging user experience
- Meal-time specific recommendations

### Urgency & Importance

This problem occurs multiple times daily for millions of people. A solution that saves even 10 minutes per day per user represents significant quality-of-life improvement. The combination of decision science (reducing choice overload) with gamification (making decisions fun) addresses both the practical and emotional aspects of the problem.

---

## Proposed Solution

### Core Concept

FoodSpin is a Next.js web application that:
1. Detects user's current location
2. Fetches nearby restaurants via Google Places API
3. Filters options by online ratings (configurable threshold)
4. Presents options in a visually appealing interface
5. User clicks "SPIN" and the app randomly selects a restaurant
6. Shows restaurant details, directions, and call-to-action

### Key Differentiators

- **Gamification First**: Makes decision-making fun rather than stressful
- **Smart Curation**: Only shows quality options above rating threshold
- **Location-Aware**: Real-time proximity-based recommendations
- **Instant Decision**: One click from paralysis to decision
- **Mobile-Optimised**: Designed for on-the-go decision-making
- **Visual Appeal**: Restaurant photos prominently displayed

### Why This Will Succeed

- Solves a real, frequent problem (3x daily for target users)
- Low friction: no account required, instant use
- Combines utility with delight (randomisation mechanic)
- Viral potential: social sharing of "fate decided" meals
- Organic discovery through word-of-mouth

### High-Level Vision

FoodSpin transforms the mundane task of choosing where to eat into a moment of excitement and discovery. Users will associate the app with spontaneity, adventure, and relief from decision burden.

---

## Target Users

### Primary User Segment: Urban Decision-Fatigued Professionals

**Demographics**:
- Age: 25-40 years old
- Location: Urban/suburban areas with high restaurant density
- Employment: Working professionals, freelancers, students
- Tech-savvy: Comfortable with mobile web apps and location services

**Current Behaviours**:
- Eat out or order food 5-10+ times per week
- Use multiple food apps (Google Maps, Yelp, delivery apps)
- Often default to familiar restaurants due to decision fatigue
- Browse food options on phone whilst hungry and indecisive

**Specific Pain Points**:
- "I'm hungry but don't know what I want"
- Analysis paralysis from too many choices
- Time wasted scrolling through options
- Relationship friction from group indecision

**Goals**:
- Make quick food decisions without stress
- Discover new places without research burden
- Inject spontaneity and fun into daily routines
- Save mental energy for more important decisions

### Secondary User Segment: Social Groups & Couples

**Profile**:
- Friends, couples, families trying to decide together
- Value fairness and fun in group decision-making
- Looking for neutral, game-like decision method

**Needs**:
- Eliminate debate and negotiation
- Fair random selection everyone accepts
- Shared experience and social interaction

---

## Goals & Success Metrics

### Business Objectives

- **User Acquisition**: 10,000+ unique users within 3 months of launch
- **Engagement**: Average 3+ spins per user per week
- **Retention**: 40% weekly active user retention after 30 days
- **Viral Growth**: 20% of users share results on social media or with friends

### User Success Metrics

- Time to decision: < 30 seconds from landing to restaurant selection
- User satisfaction: 4+ star average rating
- Discovery rate: 50% of spins result in visiting a new restaurant
- Repeat usage: Users return 3+ times per week

### Key Performance Indicators (KPIs)

- **Daily Active Users (DAU)**: Track daily engagement and growth trends
- **Spins Per User**: Average number of spins per session (target: 2-3)
- **Click-Through Rate**: % of users who click restaurant details after spin (target: 70%+)
- **Session Duration**: Time spent in app per visit (target: 1-2 minutes)
- **Restaurant Discovery**: % of spins leading to new restaurant visits (tracked via surveys)

---

## MVP Scope

### Core Features (Must Have)

- **Geolocation Detection**: Automatically detect user's current location or allow manual location entry
- **Restaurant Data Integration**: Fetch nearby restaurants from Google Places API with ratings and basic info
- **Selection Interface**: Display 6-12 restaurant options with photos
- **One-Click Selection**: Large, prominent "SPIN" button that triggers random selection
- **Result Display**: Show selected restaurant with name, rating, cuisine type, distance, and link to directions
- **Rating Filter**: Minimum rating threshold (default 3.5+ stars) to ensure quality suggestions
- **Mobile-Responsive Design**: Optimised for mobile devices with touch interactions
- **Fast Animation**: 1-second selection animation for instant gratification

### Out of Scope for MVP

- User accounts and authentication
- Favourites or history tracking
- Social features (sharing, friends, leaderboards)
- Advanced filters (cuisine preference, price range, dietary restrictions)
- Custom selection interface creation
- Restaurant reviews or detailed information pages
- Integration with delivery apps
- Native mobile apps (iOS/Android)
- Offline mode
- Multi-language support

### MVP Success Criteria

- App loads in < 2 seconds on mobile 4G
- Selection animation runs smoothly at 60fps on modern mobile browsers
- 90%+ accuracy in restaurant data (ratings, hours, location)
- Works on iOS Safari, Android Chrome, and desktop browsers
- Users can complete selection flow in < 5 seconds
- Positive qualitative feedback from 20+ beta testers

---

## Post-MVP Vision

### Phase 2 Features

- User accounts with spin history and favourites
- Customisable filters: cuisine types, price range, dietary restrictions (vegan, gluten-free, etc.)
- Social sharing: Post spin results to social media with custom graphics
- "Spin with Friends": Multiplayer mode where groups vote before spinning
- Restaurant details page: Reviews, photos, menu links integrated in-app
- Interface customisation: Adjust number of options, weight by rating vs. proximity
- Delivery integration: Option to order from selected restaurant via DoorDash/UberEats API

### Long-term Vision (1-2 Years)

- Native iOS and Android apps with push notifications
- Gamification layer: Badges, achievements for trying new places
- Community features: Follow friends, see their spins, challenge recommendations
- AI-powered personalisation: Learn preferences over time
- Business partnerships: Sponsored spins, restaurant promotions
- Expansion beyond restaurants: Activity spinner, movie spinner, etc.

### Expansion Opportunities

- White-label solution for tourism boards ("Discover Local" spinners)
- B2B product for corporate lunch coordination
- Integration with dating apps (first date location spinner)
- Licensing randomisation mechanic to other decision-making contexts
- International expansion with multi-language and regional data sources

---

## Technical Considerations

### Platform Requirements

- **Target Platforms**: Mobile-first web application (PWA capabilities for Phase 2)
- **Browser/OS Support**:
  - iOS Safari 14+
  - Android Chrome 90+
  - Desktop browsers (Chrome, Firefox, Safari, Edge) - latest 2 versions
- **Performance Requirements**:
  - Page load: < 2 seconds on 4G mobile
  - Animation: 60fps smooth performance
  - Support 1,000+ concurrent users at launch (scalable to 100k+)

### Technology Preferences

- **Frontend**: Next.js 14+ (App Router), React, TypeScript
- **Styling**: Tailwind CSS for responsive design, Framer Motion for animations
- **Backend**: Next.js API routes for server-side logic
- **Database**: Not required for MVP (API data only), consider Supabase or Firebase for Phase 2 user accounts
- **Hosting/Infrastructure**: Vercel (optimal for Next.js deployment, serverless auto-scaling)

### Integration Requirements

- **Restaurant Data API**:
  - Primary: Google Places API (Nearby Search + Place Photos)
  - Alternative: Yelp Fusion API as backup
  - Rate limits and cost considerations for API calls
- **Geolocation**: Browser Geolocation API with fallback to manual entry
- **Maps Integration**: Google Maps for directions and location display
- **Analytics**: Vercel Analytics for usage tracking

### Architecture Considerations

- **Repository Structure**: Monorepo (single Next.js project sufficient for MVP)
- **Service Architecture**: Monolithic Next.js app with API routes (microservices not needed at MVP scale)
- **Caching Strategy**: Cache restaurant API responses (1 hour TTL) to reduce API costs
- **State Management**: React hooks for client-side state (minimal state needs)
- **Security/Compliance**:
  - API key protection via server-side API routes
  - No user data collection for MVP (GDPR/privacy-friendly)
  - HTTPS required for geolocation API
  - Rate limiting on API routes to prevent abuse

---

## Constraints & Assumptions

### Constraints

- **Budget**: Bootstrap/self-funded - minimise ongoing costs (target < $100/month)
- **Timeline**: MVP launch target: 6-8 weeks from project start
- **Resources**: Solo developer
- **Technical**: Must use Next.js as specified, leverage free-tier API limits

### Key Assumptions

- Users are willing to share their location for the app to function
- Restaurant API data (Google Places) is sufficiently accurate and up-to-date
- Decision-making gamification is inherently appealing to target demographic
- Mobile web app is acceptable for MVP (native app not required initially)
- Restaurant density in target markets (urban areas) is sufficient for 6-12 options

---

## Risks & Open Questions

### Key Risks

**API Cost Risk**: Restaurant API calls could become expensive at scale
- **Mitigation**: Aggressive caching, rate limiting, monitor usage closely, stay within free tier

**User Adoption Risk**: Users may not find the mechanic compelling enough for repeat use
- **Mitigation**: Beta testing with target users, iterate on UX/gamification

**Data Quality Risk**: Inaccurate restaurant hours, ratings, or locations lead to poor user experience
- **Mitigation**: Display data source, allow user feedback, validate critical data points

### Open Questions

- Should we require location access or offer manual location entry as default?
- What's the optimal number of restaurants to display (6, 8, 10, 12)?
- How do we handle areas with < 6 quality restaurants nearby?
- Should selection be purely random or weighted by rating/proximity?
- Do we need a "Spin Again" feature if user dislikes the result?
- What is the acceptable API call cost per user spin?

### Areas Needing Further Research

- **API Selection & Cost Analysis**: Compare Google Places vs. Yelp for coverage, cost, and data quality
- **User Testing**: Validate the randomisation mechanic resonates with target users (conduct 10-20 user interviews)
- **Competitive Analysis**: Deep dive into existing random restaurant pickers to identify gaps and opportunities
- **Legal Considerations**: Terms of service for restaurant API usage, liability for recommendation accuracy
- **Interface Design**: Spinning wheel vs. grid vs. other visual metaphors

---

## Appendices

### A. Research Summary

**Preliminary Market Research**:
- Decision fatigue is well-documented psychological phenomenon
- "What to eat" is one of the most common daily micro-decisions
- Gamification increases engagement in utility apps by 30-50%
- Restaurant discovery is a key use case for location-based services

**Competitive Landscape**:
- Multiple "random restaurant picker" apps exist but have low ratings and poor UX
- Major food apps (Yelp, Google Maps) don't address decision fatigue directly
- Opportunity gap: No major player owns the "fun decision-making" space

**Technical Feasibility**:
- Next.js is mature and well-suited for this use case
- Restaurant APIs are readily available with free tiers
- Animations are achievable with modern CSS/JS libraries

### B. Stakeholder Input

**Initial User Feedback (Informal Conversations)**:
- "I'd use this all the time - I hate deciding where to eat"
- "Make sure it works fast - if it takes too long I'll just pick myself"
- "The random selection idea is fun and takes the pressure off"

### C. References

- **Google Places API Documentation**: https://developers.google.com/maps/documentation/places/web-service
- **Yelp Fusion API**: https://docs.developer.yelp.com/docs/fusion-intro
- **Next.js Documentation**: https://nextjs.org/docs
- **Decision Fatigue Research**: Barry Schwartz - "The Paradox of Choice"
- **BMAD Methodology**: https://github.com/bmad-code-org/BMAD-METHOD

---

## Next Steps

### Immediate Actions

1. **Validate API Access**: Create Google Cloud account, enable Places API, test API calls and understand rate limits/costs
2. **Technical Spike**: Build proof-of-concept interface in Next.js to validate technical approach
3. **User Validation**: Conduct 5-10 informal interviews with target users to validate problem and solution appeal

### Handoff to Development Team

This Project Brief provides the full context for FoodSpin. The next steps in the BMAD process are:

1. **Product Owner**: Create comprehensive PRD with detailed user stories and acceptance criteria
2. **Architect**: Design fullstack architecture with API integration strategy and caching approach
3. **UX Expert**: Create frontend specification with design system and interface mockups
4. **Developer**: Implement features following epic → story → code workflow

**Key Questions for Architect**:
- Optimal API selection and caching strategy
- Animation library recommendation (spinning wheel vs. grid)
- Deployment and scaling strategy for Vercel
- State management approach for restaurant data

---

## Design Evolution Note

**Original Concept**: Spinning wheel interface with 8-12 segments

**Final Implementation**: Grid-based display (6 restaurants, 3×2 layout) with random selection animation

**Reasons for Evolution**:
- Better responsive design (grid adapts better to mobile)
- Larger restaurant photos (more visual appeal)
- Faster animation (1 second vs. 3-5 seconds)
- Simpler implementation with better performance
- User feedback preferred seeing multiple options clearly

See [BMAD_PROCESS.md](./BMAD_PROCESS.md) Section 3.2 "UI Evolution" for detailed explanation of this design pivot.

---

**Document Status**: ✅ Initial Brief - Led to Successful Implementation

**Created**: 2026-01-29
**Implementation Complete**: 2026-01-29
**Owner**: Leon Kwan

---

*This project brief initiated the FoodSpin development using the BMAD (Build, Measure, Analyse, Deliver) methodology. The final implementation evolved from this initial concept based on user research and technical considerations. For the complete development story, see [BMAD_PROCESS.md](./BMAD_PROCESS.md).*
