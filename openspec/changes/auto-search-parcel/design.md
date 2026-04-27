## Context

Currently, SearchTracking.vue and Parcel.vue require users to explicitly trigger search by clicking a button or pressing Enter. Both components use the `useTracking` composable for fetching parcel data. The project already has `lodash` with debounce functionality available.

## Goals / Non-Goals

**Goals:**
- Implement auto-search that triggers as user types
- Use debouncing to prevent excessive API calls (300ms delay)
- Maintain existing button/Enter search as immediate search option
- Apply consistently to both SearchTracking.vue and Parcel.vue

**Non-Goals:**
- Changing the API or useTracking composable
- Adding loading states beyond what already exists
- Implementing search result caching
- Modifying other search components in the application

## Decisions

### Decision 1: Use lodash debounce
**Choice**: Use existing lodash `debounce` function
**Rationale**: Already available in the project, well-tested, simple to implement
**Alternative considered**: Vue's watchDebounced from VueUse - would add new dependency

### Decision 2: Debounce delay of 300ms
**Choice**: 300ms debounce delay
**Rationale**: Balances responsiveness with API efficiency. Standard UX pattern.
**Alternative considered**: 500ms - too slow for user experience; 100ms - too many API calls

### Decision 3: Minimum input length
**Choice**: Require minimum 3 characters before auto-search triggers
**Rationale**: Prevents unnecessary API calls for very short/partial inputs
**Alternative considered**: No minimum - would cause too many requests

### Decision 4: Watch input changes
**Choice**: Use Vue `watch` on trackingNumber with debounced callback
**Rationale**: Clean reactive pattern, separates auto-search from button search
**Alternative considered**: @input event handler - more verbose, same result

## Risks / Trade-offs

- [Risk] Too many API requests if debounce is too short → 300ms delay mitigates this
- [Risk] Search not triggering if user stops typing before 3 chars → Clear UX that button/Enter still works
- [Trade-off] Auto-search adds slight complexity but significantly improves UX
