# ResearchApp

A production-oriented, offline-first mobile application for educational research workflows.
Built with Expo SDK 54, TypeScript, and a clean layered architecture designed for seamless real backend integration.

---

## Table of Contents

- [Setup & Run](#setup--run)
- [Architecture Overview](#architecture-overview)
- [Token Storage & Refresh Strategy](#token-storage--refresh-strategy)
- [Offline Sync Engine](#offline-sync-engine)
- [RTL & Internationalization](#rtl--internationalization)
- [How to Run Tests](#how-to-run-tests)
- [Tradeoffs & Decisions](#tradeoffs--decisions)
- [Future Improvements](#future-improvements)

---

## Setup & Run

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go installed on your device (SDK 54)
  - iOS: App Store → search "Expo Go"
  - Android: https://expo.dev/go → select SDK 54

### Install Dependencies

```bash
npm install
npx expo install --fix
```

### Start the App

```bash
npx expo start --clear
```

Scan the QR code with Expo Go (Android) or your Camera app (iOS).

### Test Credentials

| Role  | Email                 | Password     |
|-------|-----------------------|--------------|
| User  | user@research.com     | password123  |
| Admin | admin@research.com    | admin123     |

---

## Architecture Overview

The app is structured in four distinct layers with strict unidirectional dependencies.
Screens never call storage or APIs directly — all data flows through the chain below:

```
┌─────────────────────────────────────────┐
│              UI Layer                   │
│     screens/ + components/              │
│     No direct storage or API calls      │
└──────────────────┬──────────────────────┘
                   │ calls hooks only
┌──────────────────▼──────────────────────┐
│          State / Hooks Layer            │
│      store/ (Zustand) + hooks/          │
│      Orchestrates services              │
└──────────────────┬──────────────────────┘
                   │ calls services only
┌──────────────────▼──────────────────────┐
│         Service / Domain Layer          │
│             services/                   │
│     Business rules enforced here        │
│  e.g. only ACTIVE studies accepted      │
└──────────────────┬──────────────────────┘
                   │ calls repositories only
┌──────────────────▼──────────────────────┐
│        Repository / Data Layer          │
│   repositories/ → IRepository interface │
│   Concrete impl currently points to     │
│   mock — swap to real API = one file    │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│          Mock Provider Layer            │
│           data/mock/                    │
│   Simulates latency (200–800ms)         │
│   10% random failure rate               │
│   Idempotency key enforcement           │
└─────────────────────────────────────────┘
```

### Folder Structure

```
src/
├── types/              # All TypeScript interfaces, enums, API shapes
├── constants/          # App-wide constants (token expiry, latency, etc.)
├── data/
│   ├── mock/           # Mock providers with simulated network behavior
│   └── storage/        # AsyncStorage + SecureStore wrappers
├── repositories/       # Interfaces + concrete implementations (swap point)
├── services/           # Business rules and domain logic
├── store/              # Zustand state slices
├── hooks/              # Custom React hooks
├── navigation/         # Stack navigators + typed param lists
├── screens/            # Screen components (UI only, no data logic)
├── components/         # Reusable UI components organized by domain
├── utils/              # uuid, date formatting, validation, token helpers
└── i18n/               # i18next setup, locale files, useLanguage hook
```

### Key Principle

To connect a real backend, only the files inside `src/repositories/` need to change.
The service layer, stores, and screens remain completely untouched.

---

## Token Storage & Refresh Strategy

### Storage

Tokens are stored using `expo-secure-store` which maps to:
- **iOS**: Keychain Services
- **Android**: Android Keystore + EncryptedSharedPreferences

Both `accessToken` and `refreshToken` are stored together as a JSON string under a
single secure key. The authenticated `User` object is stored separately.

### Token Lifecycle

```
App Launch
    │
    ▼
restoreSession()
    │
    ├── No tokens found ──────────────────────────→ Force Login
    │
    ├── refreshToken expired ─────────────────────→ Clear storage → Force Login
    │
    └── accessToken expired → silently refreshTokens()
            │
            ├── Success → save new tokens → restore session → App
            │
            └── Failure → clear storage → Force Login
```

### Expiry Configuration

| Token         | Expiry    | Constant                  |
|---------------|-----------|---------------------------|
| Access Token  | 5 minutes | `TOKEN_EXPIRY_MS`         |
| Refresh Token | 7 days    | `REFRESH_TOKEN_EXPIRY_MS` |

### Mock JWT Structure

Tokens follow a realistic 3-part JWT shape even in mock mode:

```
base64(header).base64(payload).mock_signature

Payload:
{
  "sub": "user-001",
  "exp": 1741775400000,
  "iat": 1741775100000,
  "type": "access"
}
```

### Refresh Token Rotation

Each time the refresh token is used it is immediately invalidated and a new pair is
issued. This prevents refresh token reuse and mirrors production security patterns.
The `AuthService.getValidAccessToken()` method is the single entry point for all
authenticated operations — callers never need to check token state manually.

---

## Offline Sync Engine

### How It Works

Observations are always saved locally first, then synced in the background:

```
User submits form
      │
      ▼
Save to AsyncStorage
  syncStatus: PENDING
  idempotencyKey: UUID (generated once, never changes)
      │
      ▼
SyncService.syncAll() triggered
(on app foreground / manual button / pull-to-refresh)
      │
      ▼
For each PENDING / FAILED observation:
  1. Set syncStatus → SYNCING
  2. POST to repository with idempotencyKey
  3a. Success → Set syncStatus → SYNCED
  3b. Failure → Set syncStatus → FAILED + save errorMessage
```

### Sync State Machine

```
PENDING → SYNCING → SYNCED
                 ↘
                  FAILED → (retry) → PENDING → SYNCING → ...
```

### Idempotency

Every observation has a UUID `idempotencyKey` generated exactly once at creation and
never changed — not even on retry. The server (mock or real) maintains a set of
processed keys and returns success immediately for duplicate submissions. This makes
retries completely safe against duplicate data.

### Business Rules Enforced at Submission

- Only **ACTIVE** studies accept observations — DRAFT/ARCHIVED are rejected at the service layer
- All required questions must be answered before local save
- If any `PHOTO_REQUIRED` question exists, at least one photo must be attached
- Only **ADMIN** users can create or edit studies and forms

---

## RTL & Internationalization

### Supported Languages

| Language | Code | Direction |
|----------|------|-----------|
| English  | `en` | LTR       |
| Arabic   | `ar` | RTL       |

### How RTL Switching Works

RTL layout requires a full app reload because React Native's layout engine reads
`I18nManager.isRTL` at startup. The switch sequence is:

1. Persist selected language to `AsyncStorage` (before reload so boot gate reads it)
2. Call `I18nManager.allowRTL()` and `I18nManager.forceRTL()`
3. Reset mock data cache so translated strings reload in the new language
4. Reload the app:
   - Development / Expo Go → `DevSettings.reload()`
   - Production build → `Updates.reloadAsync()`
5. On next boot, `initI18n()` reads the persisted language and applies RTL **before any component mounts**

### RTL-Safe Coding Conventions

All components follow these rules throughout the codebase:

- `marginStart` / `marginEnd` instead of `marginLeft` / `marginRight`
- `RowView` component wraps all horizontal layouts (auto-flips `flexDirection`)
- `textAlign: 'left'` everywhere — React Native flips it to `right` in RTL automatically
- Directional arrows use `t('common.arrow')` → returns `→` (EN) or `←` (AR)
- Dates use `formatDate()` / `formatDateTime()` with locale-aware `toLocaleDateString()`

### Mock Data Translation

All seed data (study titles, form titles, question labels, choice options) lives in the
`mockData` i18n namespace. Mock providers use lazy-initialized factory functions so data
is always returned in the currently active language. A `resetMockCache()` call on
language switch ensures the next fetch returns freshly translated content.

---

## How to Run Tests

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage

# Run a specific file
npm test -- validation.test.ts

# Watch mode
npm run test:watch
```

### Test Suites

| Suite                              | Cases | What's Covered                                                                        |
|------------------------------------|-------|---------------------------------------------------------------------------------------|
| `validation.test.ts`               | 9     | All question types, required/optional logic, empty values, PHOTO_REQUIRED exclusion   |
| `token.test.ts`                    | 6     | Expiry detection, boundary conditions, JWT encode/decode roundtrip                    |
| `mockAuthProvider.test.ts`         | 4     | Valid login, wrong credentials, token refresh, refresh token rotation                 |
| `mockObservationProvider.test.ts`  | 4     | ACTIVE acceptance, DRAFT rejection, idempotency, distinct observations                |
| `syncStore.test.ts`                | 5     | SYNCED on success, FAILED on error, lastSyncedAt, retryOne resets to PENDING          |
| `authStore.test.ts`                | 5     | Login success/failure, error clearing, logout, session restore                        |

### Testing Philosophy

Tests focus on **real business rules and edge cases**, not implementation details:
- Idempotency tested by submitting the same observation twice and asserting no duplicate
- Token rotation tested by attempting to reuse a consumed refresh token
- Sync failure resilience tested with mocked network rejections

---

## Tradeoffs & Decisions

### AsyncStorage over SQLite

**Chosen:** `@react-native-async-storage/async-storage` for observation persistence.

**Why:** Simpler API, no schema migrations, and observation counts are small enough
that full JSON parse on load is negligible for this scope.

**Tradeoff:** A production app with thousands of observations would need `expo-sqlite`
for efficient queries, indexing by `syncStatus`, and pagination.

---

### Zustand over Redux Toolkit

**Chosen:** Zustand for all state management.

**Why:** Significantly less boilerplate for this scope. No need for RTK Query since
the repository layer already handles caching concerns. Zustand stores are directly
testable with `renderHook` without a Provider wrapper.

**Tradeoff:** Redux Toolkit is preferable in larger teams for its stricter conventions,
DevTools integration, and mature middleware ecosystem.

---

### Flat Stack Navigator over Bottom Tabs

**Chosen:** A flat `NativeStackNavigator` for all screens.

**Why:** Keeps the navigation graph simple and avoids tab bar complexity with
role-based visibility (hiding the Admin tab for non-admin users).

**Tradeoff:** A production app would benefit from bottom tabs for Studies, Sync,
and Settings to improve discoverability.

---

### Mock Data Lazy Init with Cache Reset

**Chosen:** Factory functions that call `i18n.t()` at fetch time instead of static
module-level arrays.

**Why:** Ensures mock data is always returned in the active language. A
`resetMockCache()` on language switch busts the cache so the next fetch returns
freshly translated data.

**Tradeoff:** In-memory mock state is lost on full app reload — acceptable for
development, but would need persistence for a persistent demo environment.

---

### Mock JWT Simulation

**Chosen:** Tokens use `btoa`/`atob` with embedded expiry timestamps to follow
realistic JWT shape without a real backend.

**Why:** Fulfills the task requirement of realistic auth patterns. The
`AuthService.getValidAccessToken()` entry point mirrors how a real HTTP interceptor
would work in production.

**Tradeoff:** `btoa`/`atob` has no cryptographic signature validation. A real
implementation would use RS256/HS256 signing via a proper JWT library.

---

## Future Improvements

### Backend Integration
- Replace `MockStudyRepository`, `MockFormRepository`, `MockObservationRepository`
  with real HTTP implementations — `IRepository` interfaces remain unchanged
- Add an `axios` HTTP client with an auth interceptor that calls
  `AuthService.getValidAccessToken()` transparently on every request

### Sync Improvements
- Background sync via `expo-task-manager` + `expo-background-fetch`
- Push notifications via `expo-notifications` on sync complete / failed
- Exponential backoff retry for FAILED observations
- Conflict resolution for observations edited both locally and remotely

### Data Layer
- Migrate from AsyncStorage to `expo-sqlite` for efficient querying,
  pagination, and full-text search over large observation sets

### Auth
- Biometric re-authentication via `expo-local-authentication` (FaceID / TouchID)
- Auto-logout after configurable inactivity timeout

### UI & UX
- Bottom tab navigator for Studies, Sync, and Settings
- Skeleton loading screens for better perceived performance
- Optimistic UI — show observations as submitted before sync confirms
- Form draft auto-save — restore in-progress form if app is interrupted mid-fill

### Testing
- Component tests for `QuestionRenderer` covering all 6 question types
- E2E tests with Maestro covering the full observation submission flow end-to-end
- Snapshot tests for `StatusBadge` and `SyncStatusItem`
