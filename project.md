# Mentora

Mentora is a mobile learning application built with Expo and React Native. It is designed to help learners discover courses, review course information, and practice through quizzes, flashcards, and question-and-answer activities.

## Current status

The project is an active prototype. The onboarding flow, authentication screens, home course browsing flow, course details screen, and bottom navigation shell are implemented. Profile, My Courses, Leaderboard, Quiz, Flashcards, and Question & Answer currently display placeholder screens.

## Technology stack

- **Runtime/UI:** React 19, React Native 0.86, Expo SDK 57
- **Navigation:** Expo Router with file-based routes
- **Authentication:** Firebase Authentication with email/password sign-in and sign-up
- **Local auth persistence:** `@react-native-async-storage/async-storage`
- **Course data:** Hygraph GraphQL API via `graphql-request`
- **Icons/UI utilities:** Expo Vector Icons, Expo Status Bar, Safe Area Context
- **Pager navigation:** `react-native-pager-view`
- **Platforms:** Android, iOS, and web through Expo

## Project structure

```text
Mentora/
├── app/
│   ├── index.jsx                         # Welcome/onboarding screen
│   ├── sign-in.jsx                       # Firebase sign-in screen
│   ├── sign-up.jsx                       # Firebase account creation screen
│   ├── course/
│   │   ├── index.jsx                     # Course details route
│   │   └── chapter.jsx                   # Chapter route
│   ├── practices/
│   │   ├── quize.jsx                     # Quiz placeholder
│   │   ├── flashcard.jsx                 # Flashcard placeholder
│   │   └── question-ans.jsx              # Q&A placeholder
│   ├── screen/
│   │   ├── _layout.jsx                   # Pager-based bottom tab shell
│   │   ├── home.jsx                      # Practices and course lists
│   │   ├── mycourses.jsx                 # Placeholder
│   │   ├── leaderboard.jsx               # Placeholder
│   │   └── profile.jsx                   # Placeholder
│   ├── components/                       # Shared screen and course components
│   └── services/index.js                 # Hygraph course query
├── assets/                               # App icons, splash assets, and logo
├── App.js                                # Expo fallback entry component
├── index.js                              # Expo root registration
├── firebase.config.js                    # Firebase initialization
├── app.json                              # Expo app configuration
├── package.json                          # Scripts and dependencies
└── project.md                            # Project documentation
```

## Main user flows

1. The welcome screen routes users to account creation or sign-in.
2. Sign-up creates a Firebase email/password account and requires email verification.
3. Sign-in checks Firebase credentials and email verification before routing to `/screen/home`.
4. The home screen shows practice cards and course lists for `basic`, `moderate`, and `advance` levels.
5. Course cards open the course details route with the selected course serialized as a route parameter.
6. The course details screen shows the banner, price/free status, metadata, description, and chapter list.
7. The bottom pager provides Home, Leaderboard, My Courses, and Profile sections.

## Development

Install dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npm start
```

Platform shortcuts:

```bash
npm run android
npm run ios
npm run web
```

## Configuration and data sources

- Copy `.env.example` to `.env` and replace the placeholder values with the project configuration before starting Expo.
- Firebase is initialized in `firebase.config.js` from `EXPO_PUBLIC_FIREBASE_*` variables and uses AsyncStorage for persistent authentication.
- Course content is fetched from `EXPO_PUBLIC_HYGRAPH_API_URL` in `app/services/index.js`.
- The current GraphQL request expects `courses` with course metadata, banner URLs, descriptions, and chapters.
- Expo inlines `EXPO_PUBLIC_*` values into the client bundle. Firebase web configuration and a public Hygraph endpoint must not be treated as server secrets. Never put Firebase Admin credentials, service-account JSON files, private API keys, or access tokens in these variables or in the repository.

## Known limitations and next steps

- Add a real route guard so unauthenticated users cannot open learning screens directly.
- Add loading, retry, and error states to course fetching.
- Move the Hygraph endpoint and any configurable Firebase values to environment-based configuration.
- Replace serialized course route parameters with a safer shared state or ID-based fetch for larger course payloads.
- Implement enrollment, membership, chapter access, and learner progress persistence.
- Build the Quiz, Flashcards, and Question & Answer experiences.
- Implement Profile, My Courses, and Leaderboard data and UI.
- Add form validation, password reset, sign-out, automated tests, and accessibility testing.
- Review the visible encoding artifacts in some arrow/currency characters before release.

## Code conventions

- Keep route screens under `app/` and reusable UI under `app/components/`.
- Use Expo Router paths for navigation.
- Keep remote data access in `app/services/` rather than inside presentational components.
- Use accessible labels for interactive controls, matching the existing onboarding and tab navigation patterns.
