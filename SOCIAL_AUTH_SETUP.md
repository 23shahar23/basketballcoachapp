# Social Authentication Setup Guide

This guide will help you complete the setup for Google and Apple Sign-In.

## Prerequisites
- Firebase project already created
- Expo development environment set up

## Google Sign-In Setup

### Step 1: Enable Google Sign-In in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project: `basketball-coach-app-6e2a2`
3. Navigate to **Authentication** > **Sign-in method**
4. Click on **Google** provider
5. Click **Enable**
6. Note your **Web SDK configuration** - you'll need the **Web Client ID**
7. Click **Save**

### Step 2: Get Your Web Client ID

After enabling Google Sign-In in Firebase:

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to **Your apps** section
3. Find the **Web app** configuration
4. Copy the **Client ID** (it looks like: `123456789-abc123.apps.googleusercontent.com`)

### Step 3: Update Your Code

Open `/utils/socialAuth.js` and replace `YOUR_WEB_CLIENT_ID_HERE` with your actual Web Client ID:

```javascript
export const configureGoogleSignIn = () => {
  GoogleSignin.configure({
    webClientId: '123456789-abc123.apps.googleusercontent.com', // Replace with your Web Client ID
    offlineAccess: true,
  });
};
```

### Step 4: Android Configuration

For Android, you need to add SHA-1 fingerprint:

1. **Get your SHA-1 fingerprint:**
   ```bash
   # For debug builds (development)
   keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android

   # For release builds (production)
   keytool -list -v -keystore /path/to/your/release-keystore.jks -alias your-key-alias
   ```

2. **Add SHA-1 to Firebase:**
   - Go to Firebase Console > Project Settings
   - Scroll to **Your apps** > Select your Android app
   - Click **Add fingerprint**
   - Paste your SHA-1 fingerprint
   - Click **Save**

3. **Download updated google-services.json:**
   - In Firebase Console, download the new `google-services.json`
   - Place it in your Android app directory (if using bare workflow)

### Step 5: iOS Configuration

For iOS, you need to add URL schemes:

1. Your `app.json` is already configured with the Google Sign-In plugin
2. When building for iOS, make sure to run:
   ```bash
   npx expo prebuild
   ```

3. Add the reversed client ID to your iOS app's URL schemes:
   - Open your Firebase Console
   - Go to Project Settings > Your iOS app
   - Copy the **iOS URL scheme** (looks like: `com.googleusercontent.apps.123456789-abc123`)
   - This will be automatically added by Expo

## Apple Sign-In Setup

### Step 1: Enable Apple Sign-In in Firebase

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Navigate to **Authentication** > **Sign-in method**
4. Click on **Apple** provider
5. Click **Enable**
6. Click **Save**

### Step 2: Configure Apple Developer Account

⚠️ **Important:** Apple Sign-In requires:
- An Apple Developer Account ($99/year)
- A valid Bundle ID registered in your Apple Developer account

1. Go to [Apple Developer Portal](https://developer.apple.com)
2. Navigate to **Certificates, Identifiers & Profiles**
3. Click on **Identifiers**
4. Find or create your Bundle ID: `com.basketballcoach.app`
5. Enable **Sign in with Apple** capability
6. Click **Save**

### Step 3: iOS App Configuration

Your `app.json` is already configured with:
```json
{
  "ios": {
    "bundleIdentifier": "com.basketballcoach.app",
    "usesAppleSignIn": true
  },
  "plugins": [
    "expo-apple-authentication"
  ]
}
```

### Step 4: Test on Physical iOS Device

⚠️ **Apple Sign-In only works on physical iOS devices**, not in the iOS Simulator.

## Testing

### Google Sign-In Testing
- Works on Android emulator, iOS simulator, and physical devices
- Make sure you're using a Google account that's not restricted
- Test both first-time sign-in and returning user

### Apple Sign-In Testing
- Only works on physical iOS devices running iOS 13+
- You can use any Apple ID for testing
- Test both first-time sign-in and returning user

## Common Issues

### Google Sign-In

**Issue:** "Developer Error" or "10" error code
- **Solution:** Make sure your SHA-1 fingerprint is added to Firebase Console
- **Solution:** Verify your Web Client ID is correct in `socialAuth.js`

**Issue:** Sign-in works on iOS but not Android
- **Solution:** Check that you've added the correct SHA-1 fingerprint
- **Solution:** Make sure Google Sign-In is enabled in Firebase Console

### Apple Sign-In

**Issue:** "Not available" error
- **Solution:** Apple Sign-In only works on iOS 13+ and physical devices
- **Solution:** Check that `usesAppleSignIn: true` is in your `app.json`

**Issue:** Sign-in fails after entering credentials
- **Solution:** Make sure Apple Sign-In is enabled in Firebase Console
- **Solution:** Verify your Bundle ID matches in both Xcode and Firebase

## Build Commands

### Development Build
```bash
# iOS
npx expo run:ios

# Android
npx expo run:android
```

### Production Build with EAS
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure your project
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

## Next Steps

After completing this setup:

1. Test Google Sign-In on both platforms
2. Test Apple Sign-In on a physical iOS device
3. Verify that new users are created in Firestore
4. Test the onboarding flow for new users
5. Verify existing users are redirected to home screen

## Support

If you encounter issues:
- Check Firebase Console logs
- Review Expo logs: `npx expo start`
- Check authentication state in Firebase Console > Authentication > Users
