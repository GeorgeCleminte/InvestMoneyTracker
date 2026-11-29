# InvestMoneyTracker

A mobile app for tracking investments with automatic notifications, cloud synchronization, and multi-device support using Firebase.

## Features

- 📱 Android app with Kotlin
- ☁️ Firebase cloud sync (Realtime Database)
- 🔔 Push notifications at 1-year maturity
- 💾 Local SQLite database with cloud backup
- 👥 Multi-device synchronization
- 🧮 Investment statistics
- 🌐 Web testing interface (HTML + IndexedDB)
- 🔒 Secure authentication (Firebase Auth)

## Project Structure

```
InvestMoneyTracker/
├── android/              # Android Studio project
├── web/                  # HTML testing interface
├── docs/                 # Documentation
└── README.md
```

## Setup Instructions

### Android Development
1. Install Android Studio
2. Open `android/` folder in Android Studio
3. Configure Firebase (see `docs/FIREBASE_SETUP.md`)
4. Build & run on device

### Web Testing
1. Open `web/index.html` in browser
2. Use for testing before pushing to mobile

### Firebase Setup
See [FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md) for detailed Firebase configuration

## Investment Features

- **Add Investment**: Input amount, date, interest rate, notes
- **Notifications**: Automatic alert at 1-year maturity
- **Maturity Actions**: 
  - Withdraw all (amount + interest)
  - Withdraw amount, keep interest reinvested
  - Keep everything invested (new interest cycle)
- **Statistics**: Total earnings since start
- **Historical Data**: Enter past investments

## Technologies

- **Mobile**: Android 10+, Kotlin, Jetpack Compose
- **Backend**: Firebase Realtime Database, Firebase Auth, FCM
- **Local DB**: SQLite
- **Web**: HTML5, CSS3, JavaScript (IndexedDB)
 
