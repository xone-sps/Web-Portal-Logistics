# i18n Specification

## Purpose
TBD - created by archiving change add-i18n-foundation. Update Purpose after archive.
## Requirements
### Requirement: Three supported locales with Lao default
The application SHALL support exactly three locales: Lao (`lo`), English (`en`), and Chinese Simplified (`zh`). Lao SHALL be the default locale for any user without a stored preference.

#### Scenario: First-time visitor with empty storage
- **WHEN** a user opens the app for the first time and `localStorage.hal_locale` is unset
- **THEN** the application SHALL render in Lao
- **AND** the `<html lang>` attribute SHALL be `lo`

#### Scenario: Invalid stored locale
- **WHEN** `localStorage.hal_locale` contains a value other than `lo`, `en`, or `zh`
- **THEN** the application SHALL fall back to Lao
- **AND** the invalid value SHALL be overwritten with `lo`

### Requirement: Locale persistence across reloads and tabs
The application SHALL persist the active locale in `localStorage` under the key `hal_locale` and restore it on every app boot.

#### Scenario: User switches locale and refreshes
- **WHEN** the user selects English via the language switcher
- **AND** then refreshes the page
- **THEN** the application SHALL render in English on reload

#### Scenario: User opens a new tab
- **WHEN** the user has set Chinese in tab A
- **AND** opens the application in tab B
- **THEN** tab B SHALL render in Chinese

### Requirement: Language switcher present on every surface
The application SHALL render a language switcher control in both the public navbar and the private (authenticated) navbar, on both desktop and mobile viewports.

#### Scenario: Public desktop navbar
- **WHEN** an unauthenticated user views any public page on a desktop viewport
- **THEN** the language switcher SHALL be visible in the top navbar

#### Scenario: Public mobile menu
- **WHEN** an unauthenticated user opens the mobile hamburger menu on a public page
- **THEN** the language switcher SHALL be visible inside the menu

#### Scenario: Private portal navbar
- **WHEN** an authenticated user views any portal page
- **THEN** the language switcher SHALL be visible in the top navbar adjacent to the Logout control

### Requirement: Switcher displays flag icons for each locale
The language switcher SHALL display a country flag icon next to each locale option and use the active locale's flag as the trigger.

#### Scenario: Switcher trigger reflects active locale
- **WHEN** the active locale is Lao
- **THEN** the switcher trigger SHALL display the Lao flag

#### Scenario: Dropdown lists all locales with flags
- **WHEN** the user opens the switcher dropdown
- **THEN** the dropdown SHALL display three items: Lao with the Lao flag, English with the UK flag, Chinese with the China flag
- **AND** the currently active locale's item SHALL be visually marked as selected

### Requirement: Locale switching applies without page reload
Selecting a locale from the switcher SHALL update all translatable UI text reactively without requiring a page reload.

#### Scenario: User switches from Lao to English
- **WHEN** the user clicks the English option in the switcher
- **THEN** all `t()`-bound strings SHALL re-render in English
- **AND** ant-design-vue components (date pickers, pagination, modals) SHALL display English labels
- **AND** the `<html lang>` attribute SHALL update to `en`
- **AND** no full page reload SHALL occur

### Requirement: Ant Design Vue components reflect the active locale
The application SHALL configure `<a-config-provider>` so that ant-design-vue components display strings in the active locale, including a custom Lao locale for AntD when the active locale is Lao.

#### Scenario: Lao active — AntD uses custom Lao locale
- **WHEN** the active locale is Lao
- **AND** the user opens any DatePicker, Pagination, or Modal
- **THEN** AntD-rendered strings SHALL appear in Lao using the application's custom Lao locale file

#### Scenario: English active — AntD uses en_US
- **WHEN** the active locale is English
- **THEN** AntD-rendered strings SHALL appear in English (en_US)

#### Scenario: Chinese active — AntD uses zh_CN
- **WHEN** the active locale is Chinese
- **THEN** AntD-rendered strings SHALL appear in Simplified Chinese (zh_CN)

### Requirement: Font family adapts to active locale
The application SHALL apply a locale-appropriate font family to ensure correct rendering of each script.

#### Scenario: Chinese active — CJK font applied
- **WHEN** the active locale is Chinese
- **THEN** the body font-family SHALL include Noto Sans SC ahead of fallback fonts
- **AND** Chinese characters SHALL render without tofu/missing-glyph fallback

#### Scenario: Lao active — Lao font applied
- **WHEN** the active locale is Lao
- **THEN** the body font-family SHALL include Noto Sans Lao ahead of fallback fonts

### Requirement: Persistent chrome is fully translated
All text in the public navbar (`src/components/clients/Navbar.vue`), the private navbar (`src/components/navbar.vue`), and the sidebar (`src/components/sidebar.vue`) SHALL be sourced from translation keys in all three locales.

#### Scenario: Public navbar fully translated
- **WHEN** the active locale changes to any of the three supported locales
- **THEN** every visible text element in the public navbar (menu items, login/register/logout actions, modal title and message) SHALL render in the active locale
- **AND** no hardcoded Lao string SHALL remain in the navbar template

#### Scenario: Sidebar fully translated
- **WHEN** the active locale changes
- **THEN** every visible text element in the sidebar (section headers, menu item labels, tagline, primary action button) SHALL render in the active locale

#### Scenario: Private navbar fully translated
- **WHEN** the active locale changes
- **THEN** the private navbar's search placeholder and logout button SHALL render in the active locale

### Requirement: Translation key naming convention
Translation keys SHALL be lowercase, dot-separated, and prefixed by surface area (`nav.*`, `sidebar.*`, `auth.*`, `common.*`, `modal.*`).

#### Scenario: New key added for sidebar
- **WHEN** a developer adds a new sidebar string
- **THEN** the key SHALL begin with `sidebar.` and use camelCase for the suffix
- **AND** the key SHALL be added to all three locale files (`lo.ts`, `en.ts`, `zh.ts`)

### Requirement: Home page reacts to active locale
The home page at route `/` — composed of `SearchTracking.vue`, `Services.vue`, and `DownloadApp.vue` — SHALL display all visible text in the active locale.

#### Scenario: Hero section reflects active locale
- **WHEN** the active locale is English
- **AND** the user is on the home page
- **THEN** the hero title, subtitle, search-input placeholder, search button label, and loading text SHALL all render in English

#### Scenario: Services grid reflects active locale
- **WHEN** the user switches locale on the home page
- **THEN** the "Our Services" heading and all seven service labels (pre-fill, parcel status, COD, service points, call pickup, report damage, calculate freight) SHALL re-render in the new locale without a page reload

#### Scenario: Service-unavailable modal reflects active locale
- **WHEN** the active locale is Chinese
- **AND** the user clicks the "Call for pickup" service tile (which has no link)
- **THEN** the alert modal SHALL display the Chinese title and message

#### Scenario: Download section reflects active locale
- **WHEN** the user switches locale
- **THEN** the HAL Super App download heading and subtitle SHALL re-render in the new locale

### Requirement: Authenticated account pages react to active locale
The authenticated portal's account-management pages — Login, ChangePassword, Profile, and the Address list (Sender + Receiver tabs) — SHALL display all visible text in the active locale.

#### Scenario: Login form reflects active locale
- **WHEN** the active locale is English
- **AND** the user navigates to `/login`
- **THEN** the page heading, phone-number label and placeholder, password label and placeholder, and submit button SHALL all render in English

#### Scenario: Login success notification reflects active locale
- **WHEN** the user submits valid credentials with the active locale set to Chinese
- **THEN** the success notification title and message SHALL render in Chinese

#### Scenario: Profile form reflects active locale
- **WHEN** the user opens `/profile` with any non-Lao locale active
- **THEN** the section titles, form-field labels (first name, last name, date of birth, gender, province, district, village), placeholders, and the Save button SHALL render in the active locale
- **AND** the gender radio options ("Male"/"Female") SHALL render in the active locale

#### Scenario: Change-password form reflects active locale
- **WHEN** the user opens `/change-password` with the active locale set to English
- **THEN** all three password labels, placeholders, the page heading, and the submit button SHALL render in English

#### Scenario: Address tables react to locale switch
- **WHEN** the user is viewing `/address/receiver` (or `/address/sender`)
- **AND** switches the active locale via the language switcher
- **THEN** table column headers ("No.", "Name", "Phone", "Address", "Delivery branch", "Actions"), search placeholder, popconfirm title and Yes/No buttons, and modal titles ("Add receiver address" / "Edit receiver address") SHALL re-render in the new locale without a page reload

#### Scenario: Tab labels reflect active locale
- **WHEN** the user views `/address` with any locale active
- **THEN** the visible tab label ("Receiver address") SHALL render in the active locale

### Requirement: Dashboard and COD pages react to active locale
The Dashboard page and all COD module pages (Summary, Pending, Complete, Detail) SHALL display all visible text in the active locale, including dynamic content rendered by `customRender` callbacks in shared `tableColumns` definitions.

#### Scenario: Dashboard summary cards reflect active locale
- **WHEN** the user opens `/dashboard` with a non-Lao locale active
- **THEN** the section title, date-range buttons (1 month, 7 days, Latest), card titles (Inbound, Outbound, Returns), per-stat labels, and the COD summary section heading and sub-labels SHALL render in the active locale

#### Scenario: COD tabs reflect active locale
- **WHEN** the user views any `/cod/*` route
- **THEN** the three tab labels (Summary, Pending, Completed) SHALL render in the active locale

#### Scenario: COD tables react to locale switch
- **WHEN** the user is viewing the Pending COD table (or Completed)
- **AND** switches the active locale via the language switcher
- **THEN** every column header SHALL re-render in the new locale
- **AND** custom-rendered cell suffixes ("Kip", "items", "%") SHALL re-render in the new locale

#### Scenario: COD Detail shows localized labels
- **WHEN** the user opens a COD detail page with a non-Lao locale active
- **THEN** all summary card labels (Net total, Total COD, Receive date, COD fee, Transfer fee), the parcel-list section title, search placeholder, and table column headers SHALL render in the active locale

### Requirement: Parcel tracking pages react to active locale
All parcel tracking pages — Inbound (Processing/Arrived/Delivered), Outbound (Processing/Arrived/Delivered), Return (Pending/Returning/ArrivedOrigin/Returned), and the Parcel Detail page — SHALL display all visible text in the active locale, including dynamic table column headers, custom-rendered cell contents, and notifications.

#### Scenario: Inbound tab labels react to locale switch
- **WHEN** the user views `/parcel/inbound` with English active
- **THEN** the three tab labels (Shipping, Arrived at destination, Delivered) SHALL render in English

#### Scenario: Inbound table reacts to locale
- **WHEN** the user is on the Inbound Processing tab
- **AND** switches to Chinese
- **THEN** every column header re-renders in Chinese
- **AND** the date-picker placeholders, search/clear buttons, list count text, search input placeholder, and Export Excel label all reflect the new locale

#### Scenario: Tracking-not-found notification reacts to locale
- **WHEN** the user clicks a tracking-detail link without a tracking number
- **AND** the active locale is Chinese
- **THEN** the warning notification ("Incomplete data" / "Tracking number not found") SHALL render in Chinese

### Requirement: Self-delivery flow reacts to active locale
The self-delivery bill-creation page (`SelfDelivery.vue`), MyParcel list, Import Excel flow, and Success page SHALL display all visible text in the active locale.

#### Scenario: Bill-creation form reflects active locale
- **WHEN** the user opens the self-delivery form with a non-Lao locale active
- **THEN** all section titles (Sender info, Receiver info, Parcel info, Optional services, Insurance, Source/Destination), form labels, dropdown placeholders, the "Create bill" button, and the per-parcel-type labels SHALL render in the active locale

#### Scenario: MyParcel table reacts to locale
- **WHEN** the user views `/self-service/my-parcel`
- **AND** switches the active locale
- **THEN** the date pickers, parcel-type filter, table column headers, action buttons (delete, print, save), and the delete-confirmation modal SHALL re-render in the new locale

### Requirement: Report Damage form reacts to active locale
The Report Damage page (`ReportParcel.vue`) SHALL display every visible string in the active locale, including the filter bar, table column headers, popconfirm prompt, modal form labels, and submission buttons.

#### Scenario: Report form reflects active locale
- **WHEN** the user opens `/report/parcel` with English active
- **THEN** the section title, status filter, date pickers, table column headers, popconfirm Yes/No buttons, the modal form's labels and placeholders, and the Submit/Cancel buttons SHALL render in English

