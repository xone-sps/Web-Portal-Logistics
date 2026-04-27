## Why

Currently, users must click a search button or press Enter to search for parcels. This requires extra interaction and feels outdated compared to modern auto-search UX patterns. Adding auto-search with debouncing will improve user experience by showing results as they type, while preventing excessive API calls.

## What Changes

- Add auto-search functionality that triggers search automatically when user types in the input field
- Implement debouncing (300-500ms delay) to prevent excessive API requests during rapid typing
- Apply changes to both SearchTracking.vue and Parcel.vue components
- Keep existing button and Enter key search as fallback options

## Capabilities

### New Capabilities
- `auto-search`: Automatic search triggering with debounce on input change in parcel tracking search fields

### Modified Capabilities

## Impact

- **Files affected**:
  - `src/pages/clients/SearchTracking.vue`
  - `src/pages/clients/Parcel.vue`
- **Dependencies**: Uses existing `lodash` debounce function (already in project)
- **API**: No changes - uses existing `fetchTracking` from `useTracking` composable
- **UX**: Search results appear automatically as user types, reducing clicks needed
