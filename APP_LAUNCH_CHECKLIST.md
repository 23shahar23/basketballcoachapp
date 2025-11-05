# Basketball Coach App - Launch Checklist

**Last Updated:** October 17, 2024

## ✅ Completed Tasks

- [x] **EAS CLI Installed** - Version 16.23.1
- [x] **EAS Configuration Created** - `eas.json` configured with build profiles
- [x] **Privacy Policy Created** - Hebrew + English versions in `PRIVACY_POLICY.md`
- [x] **App Descriptions Written** - Ready for both stores in `APP_STORE_DESCRIPTIONS.md`
- [x] **App Icons Ready** - Icons configured in `app.json`

---

## 📋 Next Steps - Action Required

### 1. Login to Expo (Required to Build)

**Status:** ⏳ Pending - **You need to do this**

```bash
eas login
```

If you don't have an Expo account:
- The command will guide you to create one
- It's free to sign up
- You'll need an email and password

---

### 2. Host Privacy Policy Online (Required for Stores)

**Status:** ⏳ Pending

You must host `PRIVACY_POLICY.md` online and have a public URL.

**Quick Options:**

**Option A: GitHub Pages (Recommended - Free)**
```bash
# 1. Create a new repo on GitHub
# 2. Upload PRIVACY_POLICY.md (rename to index.md)
# 3. Enable GitHub Pages in repo settings
# 4. Your URL will be: https://yourusername.github.io/repo-name/
```

**Option B: Firebase Hosting (Free)**
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

**Option C: Use a Service**
- https://www.freeprivacypolicy.com/
- https://www.termsfeed.com/

**Action Items:**
- [ ] Host privacy policy online
- [ ] Update support email in privacy policy
- [ ] Get public URL
- [ ] Test URL is accessible

---

### 3. Take App Screenshots (Required for Stores)

**Status:** ⏳ Pending

**How to Take Screenshots:**

1. **Run your app:**
   ```bash
   npx expo start
   ```

2. **Open on iOS Simulator or Android Emulator**

3. **Take screenshots of:**
   - Home Dashboard (with XP and quick actions)
   - Workout Player (exercise in progress)
   - Statistics Page (with charts)
   - Team Dashboard (leaderboard visible)
   - Weekly Challenges page

**Required Sizes:**

**iOS:**
- iPhone 6.7" (1290 x 2796) - iPhone 14 Pro Max
- iPhone 6.5" (1242 x 2688) - iPhone 11 Pro Max
- iPad Pro 12.9" (2048 x 2732) - Optional

**Android:**
- Phone: 1080 x 1920 or higher
- Tablet: 1536 x 2048 - Optional

**Tips:**
- Use clean, representative data
- Add Hebrew text overlays highlighting features
- Use screenshot design tools like:
  - Canva (free templates)
  - Apple's Screenshots app
  - Figma

**Action Items:**
- [ ] Run app and take 5 screenshots
- [ ] Resize for iOS requirements
- [ ] Resize for Android requirements
- [ ] Add text overlays (optional but recommended)
- [ ] Save in organized folders

---

### 4. Create Google Play Developer Account

**Status:** ⏳ Pending

**Cost:** $25 (one-time)

**Steps:**
1. Go to https://play.google.com/console
2. Click "Create account"
3. Pay $25 registration fee
4. Complete developer profile
5. Verify identity (may take 1-2 days)

**What You'll Need:**
- Google account
- Credit card
- Business/personal information
- Phone number for verification

**Action Items:**
- [ ] Create Google Play Developer account
- [ ] Complete verification
- [ ] Save account credentials

---

### 5. Create Apple Developer Account

**Status:** ⏳ Pending

**Cost:** $99/year

**Steps:**
1. Go to https://developer.apple.com
2. Enroll in Apple Developer Program
3. Pay $99 annual fee
4. Complete verification (can take 1-2 days)

**What You'll Need:**
- Apple ID
- Credit card
- Business/personal information
- Phone number for two-factor authentication

**Important:** You need a Mac for iOS builds, but EAS can build in the cloud without a Mac!

**Action Items:**
- [ ] Create Apple Developer account
- [ ] Complete verification
- [ ] Enable two-factor authentication
- [ ] Save account credentials

---

### 6. Update App Configuration

**Status:** ⏳ Pending

Before building, update these fields:

**File: `app.json`**
```json
{
  "expo": {
    "extra": {
      "eas": {
        "projectId": "your-actual-project-id"
      }
    }
  }
}
```

You'll get the project ID when you run your first build.

**File: `eas.json`** (if submitting)
Update iOS submission details:
```json
{
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-email@example.com",
        "ascAppId": "your-app-store-connect-id",
        "appleTeamId": "your-team-id"
      }
    }
  }
}
```

**Action Items:**
- [ ] Project ID will auto-populate on first build
- [ ] Update Apple submission details (when ready to submit)

---

### 7. Test Build the App

**Status:** ⏳ Pending

Before production builds, test that everything works:

**Android Preview Build:**
```bash
eas build --platform android --profile preview
```

This creates an APK you can install on Android devices for testing.

**iOS Simulator Build:**
```bash
eas build --platform ios --profile preview
```

**Action Items:**
- [ ] Create preview Android build
- [ ] Test APK on real Android device
- [ ] Create preview iOS build (if you have Mac)
- [ ] Fix any build errors
- [ ] Test all features work

---

### 8. Build Production Apps

**Status:** ⏳ Pending (wait until everything above is done)

**Android Production Build:**
```bash
eas build --platform android --profile production
```

Creates an AAB (Android App Bundle) for Google Play.

**iOS Production Build:**
```bash
eas build --platform ios --profile production
```

Creates an IPA file for App Store.

**Or build both at once:**
```bash
eas build --platform all --profile production
```

Builds take 15-30 minutes each.

**Action Items:**
- [ ] Run production Android build
- [ ] Run production iOS build
- [ ] Download build artifacts
- [ ] Test builds one more time

---

### 9. Create Store Listings

**Status:** ⏳ Pending

#### Google Play Store

1. Go to https://play.google.com/console
2. Click "Create app"
3. Fill in basic information:
   - App name: "Basketball Coach"
   - Default language: Hebrew
   - App/Game: App
   - Free/Paid: Free
   - Declarations checkboxes

4. Complete Store Listing:
   - Short description (from `APP_STORE_DESCRIPTIONS.md`)
   - Full description (from `APP_STORE_DESCRIPTIONS.md`)
   - App icon (512 x 512)
   - Feature graphic (1024 x 500)
   - Screenshots (at least 2)
   - Category: Sports
   - Contact email
   - Privacy policy URL

5. Complete Content Rating questionnaire

6. Complete Target Audience and Content:
   - Age: 8-18 years (adjust as needed)
   - Ads: No (unless you have ads)

7. Set up pricing and distribution:
   - Free
   - Select countries
   - Content guidelines acknowledgment

**Action Items:**
- [ ] Create app in Play Console
- [ ] Complete store listing
- [ ] Upload screenshots and assets
- [ ] Complete content rating
- [ ] Set pricing and distribution

#### Apple App Store

1. Go to https://appstoreconnect.apple.com
2. Click "My Apps" > "+" > "New App"
3. Fill in information:
   - Platform: iOS
   - Name: "Basketball Coach"
   - Primary Language: Hebrew
   - Bundle ID: com.basketballcoach.app
   - SKU: basketball-coach-001

4. Complete App Information:
   - Subtitle (from descriptions file)
   - Category: Sports
   - Secondary Category: Health & Fitness
   - Content rights

5. Complete Pricing and Availability:
   - Free
   - All territories

6. Prepare for Submission:
   - Screenshots for all device sizes
   - Description (from descriptions file)
   - Keywords
   - Support URL (privacy policy URL can work)
   - Marketing URL (optional)
   - Promotional text

7. App Privacy:
   - Complete privacy questionnaire
   - Data types collected

8. Age Rating:
   - Complete questionnaire
   - Likely 4+

**Action Items:**
- [ ] Create app in App Store Connect
- [ ] Register Bundle ID
- [ ] Complete app information
- [ ] Upload screenshots
- [ ] Complete privacy questionnaire
- [ ] Complete age rating

---

### 10. Submit to Stores

**Status:** ⏳ Pending (final step!)

#### Submit to Google Play

**Option A: Using EAS (Recommended)**
```bash
eas submit --platform android --profile production
```

You'll need:
- Service account JSON key from Google Play Console
- Save as `google-play-service-account.json`

**Option B: Manual Upload**
1. Go to Play Console
2. Your app > Production > Create new release
3. Upload the AAB file from EAS build
4. Add release notes
5. Review and rollout

**Action Items:**
- [ ] Upload AAB to Play Store
- [ ] Complete release information
- [ ] Submit for review
- [ ] Monitor review status

#### Submit to Apple App Store

**Option A: Using EAS (Recommended)**
```bash
eas submit --platform ios --profile production
```

You'll need:
- Apple ID
- App-specific password
- App Store Connect App ID

**Option B: Manual Upload**
1. Use Transporter app (Mac)
2. Upload IPA file
3. Go to App Store Connect
4. Select your app > TestFlight
5. Once processed, submit for review

**Action Items:**
- [ ] Upload IPA to App Store
- [ ] Select build in App Store Connect
- [ ] Add what's new text
- [ ] Submit for review
- [ ] Provide test account if needed
- [ ] Monitor review status

---

## 📊 Progress Overview

**Completed:** 5/12 tasks (42%)

**Ready to Start:**
1. Login to Expo (takes 2 minutes)
2. Host privacy policy (takes 30 minutes)
3. Take screenshots (takes 1-2 hours)

**Requires Payment:**
- Google Play: $25 one-time
- Apple Developer: $99/year

**Estimated Time to Launch:** 1-2 weeks from now

---

## 🆘 Quick Commands Reference

```bash
# Login to Expo
eas login

# Check if logged in
eas whoami

# Configure project (if needed)
eas build:configure

# Preview build (for testing)
eas build --platform android --profile preview

# Production build
eas build --platform all --profile production

# Submit to stores
eas submit --platform all --profile production

# Check build status
eas build:list

# Run app locally
npx expo start
```

---

## 📞 Support & Resources

**Expo Documentation:**
- EAS Build: https://docs.expo.dev/build/introduction/
- EAS Submit: https://docs.expo.dev/submit/introduction/
- App Store Deployment: https://docs.expo.dev/distribution/app-stores/

**Store Guidelines:**
- Google Play Policy: https://play.google.com/about/developer-content-policy/
- App Store Guidelines: https://developer.apple.com/app-store/review/guidelines/

**Need Help?**
- Expo Forums: https://forums.expo.dev/
- Expo Discord: https://chat.expo.dev/

---

## ✅ Final Pre-Launch Checklist

Before submitting, verify:

- [ ] App builds without errors
- [ ] All features work on real devices
- [ ] Firebase authentication configured
- [ ] No test data visible
- [ ] Privacy policy URL accessible
- [ ] Support email working
- [ ] Screenshots are high quality
- [ ] Descriptions are accurate
- [ ] Icon looks good on all devices
- [ ] Splash screen displays correctly
- [ ] App doesn't crash
- [ ] Offline mode works (if applicable)
- [ ] Push notifications work (if enabled)
- [ ] Social logins work (Google/Apple)

---

## 🎉 After Launch

Once approved:
- [ ] Share with friends and team
- [ ] Ask for reviews
- [ ] Monitor crash reports
- [ ] Respond to user feedback
- [ ] Plan first update
- [ ] Promote on social media

**Good luck with your launch! 🚀🏀**
