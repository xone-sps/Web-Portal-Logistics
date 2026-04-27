## 1. SearchTracking.vue Implementation

- [x] 1.1 Import debounce from lodash in SearchTracking.vue
- [x] 1.2 Create debounced search function with 300ms delay
- [x] 1.3 Add watch on trackingNumber to trigger debounced search
- [x] 1.4 Add minimum 3 character check before auto-search triggers
- [x] 1.5 Ensure existing button and Enter key search still work immediately

## 2. Parcel.vue Implementation

- [x] 2.1 Import debounce from lodash in Parcel.vue (if not already imported)
- [x] 2.2 Create debounced search function with 300ms delay
- [x] 2.3 Add watch on trackingNumber to trigger debounced search
- [x] 2.4 Add minimum 3 character check before auto-search triggers
- [x] 2.5 Ensure existing button and Enter key search still work immediately

## 3. Testing

- [x] 3.1 Test auto-search triggers after typing 3+ characters and waiting 300ms
- [x] 3.2 Test rapid typing only triggers one search after user stops
- [x] 3.3 Test button click triggers immediate search
- [x] 3.4 Test Enter key triggers immediate search
- [x] 3.5 Test clearing input stops pending searches
