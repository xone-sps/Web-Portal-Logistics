## ADDED Requirements

### Requirement: Auto-search triggers on input change
The system SHALL automatically trigger a parcel search when the user types in the search input field, after a debounce delay of 300ms.

#### Scenario: User types tracking number
- **WHEN** user types at least 3 characters in the search input
- **AND** 300ms passes without additional typing
- **THEN** the system SHALL automatically fetch and display search results

#### Scenario: User types quickly
- **WHEN** user types multiple characters rapidly (within 300ms intervals)
- **THEN** the system SHALL wait until 300ms after the last keystroke before searching

#### Scenario: User types fewer than 3 characters
- **WHEN** user types fewer than 3 characters in the search input
- **THEN** the system SHALL NOT trigger an auto-search

### Requirement: Button and Enter search remain functional
The system SHALL maintain existing button click and Enter key search functionality as immediate search options.

#### Scenario: User clicks search button
- **WHEN** user clicks the search button
- **THEN** the system SHALL immediately trigger the search without waiting for debounce

#### Scenario: User presses Enter key
- **WHEN** user presses Enter while focused on search input
- **THEN** the system SHALL immediately trigger the search without waiting for debounce

### Requirement: Search applies to both tracking pages
The auto-search functionality SHALL be implemented in both SearchTracking.vue and Parcel.vue components.

#### Scenario: SearchTracking.vue auto-search
- **WHEN** user types in SearchTracking.vue search input
- **THEN** auto-search behavior SHALL match the debounce and minimum character requirements

#### Scenario: Parcel.vue auto-search
- **WHEN** user types in Parcel.vue search input
- **THEN** auto-search behavior SHALL match the debounce and minimum character requirements
