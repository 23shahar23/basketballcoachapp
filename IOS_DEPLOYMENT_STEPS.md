# iOS App Store Deployment - Step by Step Guide

## Status: iOS Approved ✅
**Ready to deploy to App Store!**

---

## Step 1: Build Production iOS App (30 minutes)

### Open your terminal and run:

```bash
cd /Users/shrrwn/Documents/BasketballCoachApp

# Build iOS production app
eas build --platform ios --profile production
```

### What will happen:

1. **EAS will ask about credentials:**
   ```
   ? Set up a new iOS Distribution Certificate? → Press Y (Yes)
   ? Set up a new iOS Provisioning Profile? → Press Y (Yes)
   ```

2. **Apple login:**
   - EAS will ask for your Apple ID email
   - Enter: **your Apple Developer account email**
   - You may need to generate an **App-Specific Password** from appleid.apple.com

3. **Build starts:**
   - Build ID will be displayed (e.g., `abc123-def456`)
   - Progress URL: `https://expo.dev/accounts/shahar23/projects/basketball-coach/builds/[build-id]`
   - Takes 20-30 minutes

4. **Success:**
   ```
   ✔ Build finished
   Build artifact: https://expo.dev/artifacts/[artifact-id]
   ```

---

## Step 2: Create App Screenshots (While Build is Running)

You need screenshots for iPhone 6.7" display (iPhone 14 Pro Max / 15 Pro Max).

### Option A: Take Screenshots from Simulator (Recommended)

```bash
# Open iOS Simulator
npx expo start --ios

# In simulator, press Cmd+S to save screenshot
# OR use Device → Screenshot
```

**Required Screenshots (Minimum 3, Maximum 10):**
1. Home screen with XP/Level/Streak
2. Workout video player
3. Weekly board with tasks
4. Statistics screen
5. Challenges screen (optional)

**Screenshot Specs:**
- Size: 1290 x 2796 pixels
- Format: PNG or JPEG
- No transparency
- Save to: `~/Desktop/AppStoreScreenshots/`

### Option B: Use Online Tool

Visit: https://www.screely.com/ or https://mockuphone.com/
- Upload any size screenshot
- It will resize properly

---

## Step 3: Prepare App Store Connect (15 minutes)

### Go to: https://appstoreconnect.apple.com

1. **Click "My Apps" → Find "Basketball Coach"**
   - If app doesn't exist, click **+ New App**
   - Platform: iOS
   - Name: Basketball Coach
   - Primary Language: Hebrew
   - Bundle ID: com.basketballcoach.app
   - SKU: basketball-coach-001

2. **Fill in Required Information:**

   ### App Information Tab:
   - **Name:** Basketball Coach - מאמן כדורסל
   - **Subtitle:** אימונים ומעקב לשחקנים
   - **Category:** Sports → Basketball
   - **License Agreement:** Standard Apple EULA

   ### Pricing and Availability:
   - **Price:** Free
   - **Availability:** All territories

   ### Privacy Policy:
   - **URL:** https://basketball-coach-app-6e2a2.web.app

3. **App Privacy Tab:**

   Click "Get Started" and answer:
   - **Do you collect data?** Yes
   - **Data types:**
     - ✓ Email Address (for account creation)
     - ✓ Name (for user profile)
     - ✓ User Content (workout data)
   - **How is data used?**
     - ✓ App functionality
     - ✓ Analytics
   - **Is data linked to user?** Yes
   - **Do you track users?** No

---

## Step 4: Upload Build to App Store Connect (5 minutes)

### Method 1: Automatic Upload via EAS (Easiest)

```bash
# After build completes, submit directly
eas submit --platform ios --profile production
```

**EAS will ask:**
- Apple ID: [Your Apple Developer email]
- App-specific password: [Generate at appleid.apple.com]

### Method 2: Manual Upload

If EAS submit doesn't work:

1. **Download the .ipa file:**
   ```bash
   eas build:list
   # Find your latest iOS build
   # Copy the artifact URL and download
   ```

2. **Upload via Transporter app:**
   - Download Transporter from Mac App Store
   - Open Transporter
   - Drag .ipa file into window
   - Click "Deliver"

3. **Wait 5-10 minutes** for processing

---

## Step 5: Complete Version Information (20 minutes)

Go to App Store Connect → Your App → Version 1.0

### 1. Screenshots
- Upload your 3-10 iPhone 6.7" screenshots
- Drag to reorder (first screenshot is most important)

### 2. Description (Hebrew)

```
אפליקציית Basketball Coach היא הפתרון המושלם לשחקני כדורסל המעוניינים לשפר את היכולות שלהם.

✨ מה תקבלו:
• ספריית אימונים מקיפה עם סרטוני הדרכה
• מערכת XP ורמות למעקב אחר התקדמות
• אתגרים יומיים ושבועיים
• מעקב סטטיסטי מפורט
• תכנון אימונים אישי
• לוח משימות שבועי

🏀 מתאים לכל רמה - ממתחילים ועד שחקנים מתקדמים

התחל את המסע שלך להצטיינות בכדורסל עוד היום!
```

### 3. Keywords (100 characters max)

```
כדורסל,אימון,מאמן,basketball,training,workout,sports
```

### 4. Support URL
```
https://basketball-coach-app-6e2a2.web.app
```

### 5. Marketing URL (Optional)
Leave empty or use same as support URL

### 6. Promotional Text (170 characters)
```
שפר את משחק הכדורסל שלך עם אימונים מותאמים אישית, מעקב התקדמות ואתגרים מרתקים!
```

### 7. What's New in This Version
```
גרסה ראשונה של Basketball Coach!
• ספריית אימונים מלאה
• מערכת מעקב XP ורמות
• אתגרים יומיים ושבועיים
• סטטיסטיקות מפורטות
```

---

## Step 6: Build & Test Information

### General App Information:
- **Content Rights:** Check "Yes" if you have rights to all content
- **Age Rating:** Complete questionnaire
  - Unrestricted Web Access: No
  - Contests: No
  - Gambling: No
  - Result: **4+**

### App Review Information:

**Contact Information:**
- First Name: Shahar
- Last Name: [Your last name]
- Phone: [Your phone]
- Email: shaharxron23@gmail.com

**Sign-In Required:** Yes

**Demo Account (IMPORTANT!):**
```
Username: test@basketballcoach.app
Password: TestPassword123!
```

**Notes for Reviewers:**
```
Basketball Coach helps players improve their skills through video workouts and progress tracking.

To test the app:
1. Sign in using the demo account provided
2. Navigate to the Workouts tab
3. Select and complete any workout
4. Check Statistics tab to view progress
5. Visit Weekly Board to see tasks

All features are accessible with the demo account.
Apple Sign-In is fully configured and functional.
```

### Export Compliance:
- **Does your app use encryption?** No
  (We only use standard HTTPS, which is exempt)

---

## Step 7: Select Build & Submit

1. **Wait for build to appear** (5-10 minutes after upload)
   - Refresh the page if needed
   - Build status will change from "Processing" to "Ready to Submit"

2. **Click on the build number** to select it

3. **Review everything one more time**

4. **Click "Add for Review"** (top right)

5. **Select "Manually release"** or "Automatically release"

6. **Click "Submit for Review"**

---

## Step 8: Wait for Review (24-48 hours)

Apple will review your app. You'll receive emails:
- **"App Status: Waiting for Review"** - You're in the queue
- **"App Status: In Review"** - Reviewer is testing now (usually 12-24 hours)
- **"App Status: Ready for Sale"** - ✅ APPROVED!
- Or **"App Status: Rejected"** - See rejection reasons and fix

### If Rejected:

Most common reasons:
1. **Missing screenshots** - Add them and resubmit
2. **Apple Sign-In not working** - Test on real device
3. **Demo account doesn't work** - Verify credentials
4. **Privacy policy issue** - Update and redeploy

You can reply in Resolution Center and resubmit.

---

## Step 9: After Approval 🎉

1. **App goes live automatically** (or you can release manually)
2. **Share the App Store link:**
   ```
   https://apps.apple.com/app/basketball-coach/[app-id]
   ```
3. **Monitor reviews and ratings**
4. **Respond to user feedback**
5. **Plan next update!**

---

## Quick Command Reference

```bash
# Build iOS app
eas build --platform ios --profile production

# Submit to App Store
eas submit --platform ios --profile production

# Check build status
eas build:list

# Download build
eas build:download [build-id]

# View build in browser
eas build:view [build-id]
```

---

## Troubleshooting

### "Build failed - credentials error"
```bash
# Clear credentials and try again
eas credentials --platform ios
# Select "Clear all credentials" → Yes
# Then rebuild
```

### "Can't find build in App Store Connect"
- Wait 10 minutes and refresh
- Check build was uploaded successfully
- Verify bundle ID matches

### "Screenshots wrong size"
- Use exactly 1290 x 2796 pixels
- Take from iPhone 14 Pro Max simulator
- Or use online resizing tool

---

## Need Help?

- EAS Build Docs: https://docs.expo.dev/build/introduction/
- App Store Connect: https://appstoreconnect.apple.com
- Apple Support: https://developer.apple.com/support/

---

**Good luck with your iOS submission! 🏀🚀**
