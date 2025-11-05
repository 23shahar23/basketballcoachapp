# App Store Deployment Guide

Complete guide for publishing Basketball Coach app to both Google Play Store and Apple App Store.

## Pre-Deployment Checklist

### Required Assets

Before submitting to stores, prepare these assets:

#### App Icons
- **iOS:** 1024x1024px (already have: `./assets/images/icon.png`)
- **Android:** Adaptive icon (already configured in `app.json`)

#### Screenshots
Prepare screenshots for different device sizes:
- **iOS:**
  - iPhone 6.7" (1290x2796) - iPhone 14 Pro Max
  - iPhone 6.5" (1242x2688) - iPhone 11 Pro Max
  - iPad Pro 12.9" (2048x2732)
- **Android:**
  - Phone (1080x1920 or higher)
  - 7" Tablet (1200x1920)
  - 10" Tablet (1536x2048)

#### Marketing Materials
- App description (Hebrew and English)
- Feature list
- Privacy Policy URL
- Support URL/Email
- App category
- Keywords for search optimization

### Current App Configuration

Your app is configured with:
- **Display Name:** "Basketball Coach"
- **Bundle ID (iOS):** `com.basketballcoach.app`
- **Package Name (Android):** `com.basketballcoach.app`
- **Version:** 1.0.0
- **Version Code (Android):** 1

## Option 1: Using Expo Application Services (EAS) - Recommended

EAS makes building and submitting much easier. This is the recommended approach for Expo apps.

### Step 1: Install EAS CLI

```bash
npm install -g eas-cli
```

### Step 2: Login to Expo

```bash
eas login
```

If you don't have an Expo account, create one at [expo.dev](https://expo.dev)

### Step 3: Configure EAS

```bash
eas build:configure
```

This will create an `eas.json` file. Customize it:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      },
      "ios": {
        "autoIncrement": true
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

### Step 4: Build for Production

#### Android Build
```bash
eas build --platform android --profile production
```

This will:
- Build an Android App Bundle (.aab)
- Handle code signing automatically
- Upload to EAS servers

#### iOS Build
```bash
eas build --platform ios --profile production
```

This will:
- Build an iOS .ipa file
- Handle certificates and provisioning profiles
- Upload to EAS servers

⚠️ **Note:** iOS builds require an Apple Developer account ($99/year)

### Step 5: Submit to Stores

#### Submit to Google Play Store
```bash
eas submit --platform android --profile production
```

You'll need:
- Google Play Developer account ($25 one-time fee)
- Service account JSON key from Google Play Console

#### Submit to Apple App Store
```bash
eas submit --platform ios --profile production
```

You'll need:
- Apple Developer account ($99/year)
- App-specific password from Apple ID

## Option 2: Manual Build and Submission

### Android - Google Play Store

#### Step 1: Create Google Play Developer Account

1. Go to [Google Play Console](https://play.google.com/console)
2. Pay the $25 one-time registration fee
3. Complete account setup

#### Step 2: Generate Android App Bundle

```bash
# Using EAS (easier)
eas build --platform android --profile production

# Or build locally (requires Android Studio)
npx expo run:android --variant release
```

#### Step 3: Create App Signing Key

For local builds, generate a keystore:

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore basketball-coach-release.keystore -alias basketball-coach -keyalg RSA -keysize 2048 -validity 10000
```

Keep this keystore file safe! You'll need it for all future updates.

#### Step 4: Configure Signing in app.json

```json
{
  "expo": {
    "android": {
      "package": "com.basketballcoach.app",
      "versionCode": 1
    }
  }
}
```

#### Step 5: Submit to Play Store

1. Go to [Google Play Console](https://play.google.com/console)
2. Click **Create app**
3. Fill in app details:
   - App name: "Basketball Coach"
   - Default language: Hebrew
   - App or game: App
   - Free or paid: Free
4. Complete store listing:
   - Short description (80 characters)
   - Full description (4000 characters)
   - App screenshots (minimum 2)
   - Feature graphic (1024x500)
   - App icon (512x512)
5. Set content rating (use questionnaire)
6. Set target audience (likely 8-18 years)
7. Upload your .aab file under **Production** track
8. Complete pricing and distribution
9. Submit for review

### iOS - Apple App Store

#### Step 1: Create Apple Developer Account

1. Go to [Apple Developer](https://developer.apple.com)
2. Enroll in Apple Developer Program ($99/year)
3. Complete account verification (can take 1-2 days)

#### Step 2: Register App ID

1. Go to [Apple Developer Portal](https://developer.apple.com/account)
2. Navigate to **Certificates, Identifiers & Profiles**
3. Click **Identifiers** > **+** button
4. Select **App IDs** > **App**
5. Fill in:
   - Description: "Basketball Coach"
   - Bundle ID: `com.basketballcoach.app` (Explicit)
   - Capabilities: Enable **Sign in with Apple**
6. Click **Continue** > **Register**

#### Step 3: Create App in App Store Connect

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Click **My Apps** > **+** > **New App**
3. Fill in:
   - Platform: iOS
   - Name: "Basketball Coach"
   - Primary Language: Hebrew
   - Bundle ID: Select `com.basketballcoach.app`
   - SKU: `basketball-coach-app-001` (unique identifier)
   - User Access: Full Access
4. Click **Create**

#### Step 4: Build and Archive

```bash
# Using EAS (recommended)
eas build --platform ios --profile production

# Or build locally (requires Xcode and Mac)
npx expo run:ios --configuration Release
```

#### Step 5: Complete App Store Information

In App Store Connect:

1. **App Information:**
   - Category: Sports
   - Subcategory: Basketball
   - Content Rights: Check if using third-party content

2. **Pricing and Availability:**
   - Price: Free
   - Availability: All territories (or select specific countries)

3. **App Privacy:**
   - Complete privacy questionnaire
   - Data types collected:
     - Email address (for authentication)
     - Name (for user profile)
     - User content (workout data, game stats)

4. **Prepare for Submission:**
   - App screenshots (required for all device sizes)
   - App preview videos (optional but recommended)
   - Description (Hebrew and English)
   - Keywords (basketball, coach, training, workout)
   - Support URL
   - Marketing URL (optional)
   - Promotional text (170 characters)
   - Description (4000 characters)
   - What's New (for updates)

5. **Build:**
   - Upload your .ipa using Transporter app or EAS submit
   - Select build for this version
   - Add build number

6. **Age Rating:**
   - Complete questionnaire
   - Likely rating: 4+

7. **Submit for Review**

#### Step 6: Review Notes

Provide clear testing instructions:
- Test account credentials (if needed)
- Demo video showing key features
- Explanation of social login setup

## Post-Submission

### Android Review Process
- Usually takes 1-3 days
- Can be expedited if urgent

### iOS Review Process
- Usually takes 24-48 hours
- Can be rejected for various reasons
- Common rejection reasons:
  - Missing privacy policy
  - Incomplete app information
  - Bugs or crashes
  - Misleading screenshots

## App Updates

### Version Management

When releasing updates:

1. Update version in `app.json`:
   ```json
   {
     "version": "1.1.0",
     "android": {
       "versionCode": 2
     }
   }
   ```

2. Build new version:
   ```bash
   eas build --platform all --profile production
   ```

3. Submit to stores:
   ```bash
   eas submit --platform all --profile production
   ```

### Versioning Strategy

Use semantic versioning (MAJOR.MINOR.PATCH):
- **MAJOR:** Breaking changes
- **MINOR:** New features
- **PATCH:** Bug fixes

Examples:
- 1.0.0 → Initial release
- 1.1.0 → Added team dashboard feature
- 1.1.1 → Fixed login bug
- 2.0.0 → Complete redesign

## Testing Before Submission

### Required Testing

1. **Authentication Flow:**
   - Email/password signup
   - Email/password login
   - Google Sign-In
   - Apple Sign-In (on device)
   - Password reset

2. **Core Features:**
   - Complete onboarding
   - View and complete workouts
   - Track statistics
   - Log games
   - Complete challenges
   - View team dashboard

3. **Edge Cases:**
   - No internet connection
   - Poor network conditions
   - App backgrounding/foregrounding
   - Push notifications
   - Deep linking

4. **Devices:**
   - Test on multiple screen sizes
   - Test on older OS versions
   - Test on low-end devices

### Beta Testing

Consider using TestFlight (iOS) and Internal Testing (Android) before public release:

```bash
# Build for internal testing
eas build --platform android --profile preview

# Distribute via TestFlight
eas submit --platform ios --profile production
```

## Privacy Policy & Terms

You MUST have:
- Privacy Policy (required by both stores)
- Terms of Service (recommended)

These should be hosted online and linked in your store listings.

## Support Resources

### Expo Documentation
- [EAS Build](https://docs.expo.dev/build/introduction/)
- [EAS Submit](https://docs.expo.dev/submit/introduction/)
- [App Store Deployment](https://docs.expo.dev/distribution/app-stores/)

### Store Guidelines
- [Google Play Policy](https://play.google.com/about/developer-content-policy/)
- [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)

## Costs Summary

### One-Time Costs
- Google Play Developer: $25
- App Icon Design: $0-500 (optional)
- Screenshots/Marketing: $0-1000 (optional)

### Annual Costs
- Apple Developer Program: $99/year
- Expo EAS Build: Free tier available, paid plans from $29/month

### Optional Services
- Firebase (your current usage is likely free)
- Push notifications (included in free tier)
- Analytics (included in free tier)

## Timeline Estimate

- **Preparing assets:** 1-3 days
- **Firebase setup:** 1-2 hours
- **Building apps:** 30-60 minutes (with EAS)
- **Submitting to stores:** 1-2 hours
- **Review process:** 1-7 days
- **Total:** 1-2 weeks from start to published

## Next Steps

1. ✅ Complete social authentication setup (see SOCIAL_AUTH_SETUP.md)
2. Set up EAS account and configure project
3. Prepare marketing assets (screenshots, descriptions)
4. Create Privacy Policy and Terms of Service
5. Build and test production builds
6. Submit to both stores
7. Monitor review status
8. Respond to any reviewer feedback
9. Launch! 🚀

Good luck with your app launch! 🏀
