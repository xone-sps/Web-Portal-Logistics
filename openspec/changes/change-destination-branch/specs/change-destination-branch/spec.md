## ADDED Requirements

### Requirement: Edit-destination action on the shipment detail
The system SHALL provide an "Edit destination" action on the shipment detail view for a parcel that is eligible to have its destination branch changed (per the mobile flow, a parcel arrived at / in transit to its destination branch), accessible from the customer's inbound "Arrived at destination" list on the web portal.

#### Scenario: Eligible parcel
- **WHEN** the customer opens the shipment detail of an eligible parcel
- **THEN** the system SHALL display an "Edit destination" action

#### Scenario: Ineligible parcel
- **WHEN** the customer opens the shipment detail of a parcel that is not eligible for a destination change
- **THEN** the system SHALL NOT display the "Edit destination" action

#### Scenario: A change request is already pending
- **WHEN** a parcel already has a change-destination request under review
- **THEN** the system SHALL NOT offer a new "Edit destination" action and SHALL instead show the pending request status

### Requirement: Change-destination wizard
When the customer triggers "Edit destination", the system SHALL guide them through a multi-step wizard: edit form → select new destination branch → review & confirm → success.

#### Scenario: Open the edit form
- **WHEN** the customer clicks "Edit destination" for an eligible parcel
- **THEN** the system SHALL open a form showing the read-only shipment number, the receiver contact fields, a destination-branch selector, and the COD amount
- **AND** the system SHALL show a warning that changing the destination applies a one-time change fee and the stated COD rule

#### Scenario: Select a new destination branch
- **WHEN** the customer opens the destination selector
- **THEN** the system SHALL show a searchable list of branches (branch name and branch code) from which to choose the new destination

#### Scenario: New branch equals current branch
- **WHEN** the customer selects a branch identical to the parcel's current destination branch
- **THEN** the system SHALL prevent advancing and indicate that a different branch must be chosen

#### Scenario: Review before confirming
- **WHEN** the customer proceeds from the edit form
- **THEN** the system SHALL show a review step summarizing the new destination and receiver details with a "Confirm & submit request" action and a way to go back and edit

### Requirement: Submit the change request
The system SHALL submit the change-destination request with the new branch and receiver details and report the outcome.

#### Scenario: Successful submission
- **WHEN** the customer confirms on the review step
- **THEN** the system SHALL submit the request, show a success confirmation indicating the request is under review, and close the wizard

#### Scenario: Submission fails
- **WHEN** the backend rejects the request
- **THEN** the system SHALL show an error, keep the wizard open, and leave the parcel's destination unchanged

#### Scenario: Submission in progress
- **WHEN** the request is being submitted
- **THEN** the system SHALL disable the confirm action and show a loading state to prevent duplicate submissions

### Requirement: Reflect request review status
After a request is submitted, the system SHALL reflect its status on the shipment detail: under review, then applied once approved.

#### Scenario: Request under review
- **WHEN** a change-destination request has been submitted but not yet approved
- **THEN** the shipment detail SHALL show an "under review" indicator for the destination change

#### Scenario: Request approved
- **WHEN** the change-destination request has been approved
- **THEN** the shipment detail SHALL show the new destination branch as the effective destination and indicate the change is complete

### Requirement: Localized labels and messages
All user-facing text for the change-destination flow SHALL be provided through the i18n system in Lao, English, and Chinese.

#### Scenario: Display in the active language
- **WHEN** the customer uses the flow in any supported language (lo, en, zh)
- **THEN** the action label, wizard steps, warning banner, validation messages, status indicators, and result notifications SHALL be shown in that language
