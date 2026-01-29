# FoodSpin Testing Guide

## 📋 Overview

This directory contains test suites for the FoodSpin application. Tests are organised by component and functionality to ensure comprehensive coverage and maintainability.

## 🚀 Getting Started

### Install Testing Dependencies

```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event @vitejs/plugin-react jsdom
```

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test GridSpinner.test.tsx
```

## 📁 Test Structure

```
__tests__/
├── components/           # Component unit tests
│   ├── GridSpinner.test.tsx
│   ├── ResultCard.test.tsx
│   └── LocationInput.test.tsx
├── api/                  # API integration tests
│   └── restaurants.test.ts
└── README.md            # This file
```

## 🧪 Test Categories

### Unit Tests
- **GridSpinner**: Grid display, card interactions, keyboard navigation, animations
- **ResultCard**: Result modal, button functionality, URL generation
- **LocationInput**: Manual location entry, Google Places Autocomplete

### Integration Tests
- **Restaurant API**: Endpoint testing, hotel filtering, rate limiting, caching

### Accessibility Tests
- Keyboard navigation
- Screen reader compatibility
- ARIA attributes
- Focus management

## ✅ Current Test Status

**🎉 All tests implemented and passing!**

```
Test Files: 4 passed (4)
Tests: 142 passed (142)
- Component Tests: 95 passed
- API Integration Tests: 47 passed
```

**Test Breakdown:**
- ✅ **GridSpinner.test.tsx** - 21 tests
  - Grid display and rendering
  - Card interactions (click handlers)
  - Keyboard navigation
  - Spin animation behavior
  - Accessibility features

- ✅ **ResultCard.test.tsx** - 38 tests
  - Restaurant information display
  - Action buttons (directions/reviews)
  - URL generation and encoding
  - Missing data handling
  - Accessibility compliance

- ✅ **LocationInput.test.tsx** - 36 tests
  - Google Places Autocomplete integration
  - Geocoding functionality
  - Keyboard navigation
  - Session storage
  - Error handling

- ✅ **restaurants.test.ts** - 47 tests
  - API endpoint validation
  - Google Places API integration
  - Hotel filtering logic
  - Rating filtering with fallback
  - Caching mechanism
  - Rate limiting
  - Error handling and edge cases

**Code Quality:**
- ✅ 0 TypeScript errors
- ✅ 0 ESLint warnings
- ✅ All tests type-safe
- ✅ Comprehensive mocking strategy

## 📝 Writing Tests

### Component Test Template

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import YourComponent from '@/components/YourComponent';

describe('YourComponent', () => {
  it('should render correctly', () => {
    render(<YourComponent />);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });

  it('should handle interactions', () => {
    render(<YourComponent />);
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(/* assertion */).toBe(true);
  });
});
```

### API Test Template

```typescript
describe('API Endpoint', () => {
  it('should return expected data', async () => {
    const response = await fetch('/api/endpoint');
    const data = await response.json();
    expect(data).toMatchObject({ /* expected shape */ });
  });
});
```

## 🎯 Testing Best Practices

1. **Test Behavior, Not Implementation**: Focus on what the component does, not how it does it
2. **Use Semantic Queries**: Prefer `getByRole`, `getByLabelText` over `getByTestId`
3. **Test Accessibility**: Include keyboard navigation and ARIA attribute tests
4. **Mock External Dependencies**: Mock API calls, Google Maps, etc.
5. **Keep Tests Isolated**: Each test should be independent
6. **Use Descriptive Names**: Test names should clearly describe what they test
7. **Test Edge Cases**: Include tests for error states, empty data, etc.

## 🔍 Coverage Achieved

- ✅ **Components**: 100% of critical components tested
- ✅ **API Routes**: 100% of endpoints tested
- ✅ **Critical Paths**: All user flows covered
- ✅ **Accessibility**: All interactive elements tested
- ✅ **Edge Cases**: Error states, missing data, rate limiting
- ✅ **Type Safety**: All tests fully typed with TypeScript

## 📊 Running Coverage Reports

```bash
npm run test:coverage
```

Coverage reports will be generated in the `coverage/` directory.

## 🐛 Common Issues

### Tests Not Running
- Ensure all dependencies are installed: `npm install`
- Check that vitest.config.ts is properly configured
- Verify test files match pattern: `**/*.test.{ts,tsx}`

### Module Resolution Errors
- Check that path aliases (`@/`) are configured in vitest.config.ts
- Ensure tsconfig.json paths match vitest config

### Async Tests Timing Out
- Use `waitFor` from @testing-library/react
- Increase timeout if needed: `it('test', { timeout: 10000 }, async () => {})`

## 🔗 Useful Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Jest DOM Matchers](https://github.com/testing-library/jest-dom)
- [Testing Accessibility](https://testing-library.com/docs/queries/about#priority)

## 🎯 Test Implementation History

Built using BMAD methodology with `/qa` agent:
- ✅ Component test suite (95 tests)
- ✅ API integration test suite (47 tests)
- ✅ Type safety and linting
- ✅ Comprehensive mocking strategy
- ✅ Accessibility testing

## 🚧 Future Enhancements

- [ ] Add E2E tests with Playwright
- [ ] Set up CI/CD pipeline for automated testing
- [ ] Add visual regression testing
- [ ] Add performance testing
- [ ] Increase coverage reporting thresholds
