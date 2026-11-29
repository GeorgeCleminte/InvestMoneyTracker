# Firebase Setup Guide

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a new project"
3. Name: `InvestMoneyTracker`
4. Enable Google Analytics (optional)
5. Click "Create Project"

## Step 2: Register Android App

1. In Firebase Console, click "Add app" → Select Android
2. Package name: `com.investtracker.app`
3. App nickname: `InvestMoneyTracker`
4. Debug signing certificate SHA-1:
   - Run in terminal: `./gradlew signingReport` (or on Windows: `gradlew.bat signingReport`)
   - Copy SHA-1 from debug variant
5. Click "Register app"
6. Download `google-services.json`
7. Place in `android/app/` folder

## Step 3: Configure Android Project

Add to `android/build.gradle`:
```gradle
buildscript {
    dependencies {
        classpath 'com.google.gms:google-services:4.4.0'
    }
}
```

Add to `android/app/build.gradle`:
```gradle
apply plugin: 'com.google.gms.google-services'

dependencies {
    // Firebase
    implementation platform('com.google.firebase:firebase-bom:33.1.0')
    implementation 'com.google.firebase:firebase-auth-ktx'
    implementation 'com.google.firebase:firebase-database-ktx'
    implementation 'com.google.firebase:firebase-messaging-ktx'
}
```

## Step 4: Enable Firebase Services

In Firebase Console:

### a) Authentication
- Go to "Build" → "Authentication"
- Click "Get started"
- Enable "Email/Password" sign-in method
- Save

### b) Realtime Database
- Go to "Build" → "Realtime Database"
- Click "Create Database"
- Start in test mode (we'll secure it later)
- Choose region (e.g., `europe-west1` for Europe)

### c) Cloud Messaging (Notifications)
- Go to "Build" → "Cloud Messaging"
- Sender ID and API Key should auto-generate
- Note the Sender ID for later

## Step 5: Database Rules

Go to Realtime Database → "Rules" tab. Replace with:

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid",
        "investments": {
          ".indexOn": ["maturityDate", "createdDate"]
        }
      }
    }
  }
}
```

This ensures:
- Users can only read/write their own data
- Database indexed by maturityDate for queries

## Step 6: Security Checklist

✅ Authentication enabled (Email/Password)
✅ Realtime Database in test mode
✅ Rules configured (users only see their data)
✅ Cloud Messaging enabled
✅ `google-services.json` in app folder

## Database Structure

```
users/
  {uid}/
    email: "user@example.com"
    createdAt: 1234567890
    investments/
      {investmentId}/
        amount: 1000
        date: "2024-01-15"
        interestRate: 5.5
        notes: "Company savings"
        maturityDate: "2025-01-15"
        status: "active" | "completed" | "partial"
        maturityAmount: 1055
        notes: "..."
```

## Testing Cloud Messaging

1. Build & run app
2. User logs in
3. Firebase automatically saves device FCM token
4. Test notification:
   - Firebase Console → Cloud Messaging
   - Send a test message to your device

## Troubleshooting

### "google-services.json not found"
- Ensure file is in `android/app/` folder
- Sync Gradle

### "Could not resolve com.google.gms:google-services"
- Update gradle version in `build.gradle`

### Notifications not working
- Check if user is logged in
- Check Firebase Cloud Messaging is enabled
- Verify device token is saved

## Next Steps

1. Configure `google-services.json` in app folder
2. Update build.gradle files
3. Create Firebase instance in MainActivity
4. Implement authentication screen
5. Build and test on device
