# RN Banking Example

React Native banking-style demo app backed by Supabase. It includes authentication, a home dashboard with balances and transactions, conversations with real-time chat, and a payment flow.

## Features
- Authentication: email/password sign-in and sign-up using Supabase auth with secure session handling.
- Home dashboard: current balance card plus an infinite/refreshable transaction feed with quick actions to pay or chat from any transaction.
- Conversations: user directory to start or resume conversations; creates a conversation on demand.
- Chat: real-time messaging per conversation with payment shortcuts from chat.
- Payments: enter amount → pick contact → confirm; integrates with transactions and chat context.
- UX helpers: error boundary, logging, safe-area handling, gesture support, consistent theming.

## Screenshots
<img src="screenshots/1.png" width="20%" /> <img src="screenshots/2.png" width="20%" /> <img src="screenshots/3.png" width="20%" /> <img src="screenshots/4.png" width="20%" />
<img src="screenshots/5.png" width="20%" /> <img src="screenshots/6.png" width="20%" /> <img src="screenshots/8.png" width="20%" /> <img src="screenshots/9.png" width="20%" />

## Tech stack
- React Native 0.82 + React 19 (TypeScript)
- React Navigation (native stack)
- Supabase JS client with real-time subscriptions
- FlashList for performant lists
- React Native Gesture Handler, Safe Area Context, Screens
- React Native Keychain for secure storage
- React Native Image Picker, RN FS utilities
- Jest + React Native Testing Library setup (via default RN tooling)

## Prerequisites
- Node.js 20+ and the React Native toolchain for iOS/Android.
- Supabase project:
  - Create a new Supabase project in the Supabase dashboard.
  - Open the SQL editor and run the schema in `schema.sql` (from the repo root) to create tables, policies, and RPCs.
  - Copy your project `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
  - Create a `.env` in the project root:
    ```
    SUPABASE_URL=https://your-project-ref.supabase.co
    SUPABASE_ANON_KEY=your-anon-key
    ```

## Setup
1) Install dependencies:
```sh
npm install
```
2) iOS only: install pods once dependencies are installed:
```sh
cd ios && bundle install && bundle exec pod install && cd ..
```
3) Start Metro:
```sh
npm start
```
4) Run the app:
```sh
npm run android
# or
npm run ios
```

## Troubleshooting
- Ensure the `.env` values match your Supabase project.
- Clear build artifacts if native errors persist (`cd android && ./gradlew clean` or `cd ios && xcodebuild -alltargets clean`), then reinstall pods/gradle as needed.
