# Testing Guide - Basketball Coach App

## Current Test Account Issue - FIXED! ✅

The account `basketballcoachapp23@gmail.com` was created but stuck because:
1. ❌ Firebase created the account immediately
2. ❌ App wasn't checking if email was verified
3. ❌ User could bypass verification on app restart

**This is now FIXED!**

---

## ✅ What I Fixed

### 1. **Auth Flow Now Checks Everything**

The app now checks (in order):
```
1. Is user logged in? → No → Go to Welcome
2. Does verification code exist? → Yes → Go to Email Verification
3. Does user profile exist? → No → Go to Role Selection
4. Is onboarding complete? → No → Go to Onboarding (Player or Coach)
5. Everything done? → Yes → Go to Home
```

### 2. **Proper Gating**
- Users MUST verify email before proceeding
- Users MUST select role before proceeding
- Users MUST complete onboarding before accessing app

---

## 🧪 How to Test Properly

### Clean Test (Recommended):

1. **Delete the stuck account from Firebase:**
   - Go to https://console.firebase.google.com
   - Select project: `basketball-coach-app-6e2a2`
   - Go to "Authentication" → "Users"
   - Find `basketballcoachapp23@gmail.com`
   - Click the 3 dots → "Delete account"
   - Confirm deletion

2. **Start fresh:**
   ```bash
   npx expo start
   ```

3. **Register new account:**
   - Use a different email: `test1@example.com`
   - Enter password
   - Click Register

4. **You'll see alert with code:**
   ```
   🔢 Your code: 123-456
   ```

5. **Enter the code** on verification screen

6. **Select role:** Player or Coach

7. **Complete onboarding**

8. **Now you're in!**

---

## 🏀 Test Scenarios

### Test 1: Player Registration
1. Register as new user
2. Verify email with code from alert
3. Select "Player"
4. Complete player onboarding (name, age, etc.)
5. ✅ Should reach Home tab

### Test 2: Coach Registration
1. Register as new user
2. Verify email with code
3. Select "Coach"
4. Enter coach code: `COACH2024`
5. Complete coach onboarding (name, team name)
6. ✅ Should reach Home tab (will have coach features later)

### Test 3: App Restart (This was broken, now fixed!)
1. Register new user
2. **Close app BEFORE verifying email**
3. Reopen app
4. ✅ Should go to Email Verification screen (not home!)

### Test 4: Back Button
1. Register new user
2. On Email Verification screen
3. Click back button (top right)
4. ✅ Should sign out and return to Welcome

---

## 🔑 Valid Coach Codes

- **COACH2024**
- **PILOT2024**
- **BBALL2024**

(Case insensitive - users can type in any case)

---

## 🐛 Common Issues & Solutions

### Issue: "User already exists"
**Solution:** Use a different email or delete the account from Firebase Console

### Issue: "Stuck on verification screen"
**Solution:** Click the back button (top right arrow) to sign out

### Issue: "Code doesn't work"
**Solution:** Check the console/alert for the actual code. In testing mode, it shows in an alert popup.

### Issue: "No code in alert"
**Solution:** Check you're running latest code. The alert should show immediately after registration.

---

## 📊 Firebase Console - Useful Links

- **Authentication Users:** https://console.firebase.google.com/project/basketball-coach-app-6e2a2/authentication/users
- **Firestore Database:** https://console.firebase.google.com/project/basketball-coach-app-6e2a2/firestore
- **Email Verifications Collection:** Check `emailVerifications` collection to see pending codes

---

## 🧹 Clean Up Test Data

### Delete Test User:
1. Firebase Console → Authentication → Users
2. Find test email
3. Delete account

### Delete Test Data:
1. Firebase Console → Firestore
2. Delete from:
   - `users` collection
   - `emailVerifications` collection

---

## ✅ Verification Checklist

Test that you CAN'T:
- [ ] Access app without verifying email
- [ ] Access app without selecting role
- [ ] Access app without completing onboarding
- [ ] Bypass verification by restarting app

Test that you CAN:
- [ ] See verification code in alert
- [ ] Enter code and proceed
- [ ] Select Player role and complete onboarding
- [ ] Select Coach role, enter code, and complete onboarding
- [ ] Use back button to sign out from verification
- [ ] Register with different emails

---

## 🎯 Next Steps for Production

Before launching to real users:

1. **Set up real email sending** (see EMAIL_SETUP_GUIDE.md)
2. **Change testing mode to false** in emailVerification.ts
3. **Test with real emails** (Gmail, Outlook, etc.)
4. **Remove test accounts** from Firebase
5. **Update coach codes** or move to Firebase for management

---

## 📝 Notes

- Currently in **TESTING MODE** - codes show in alerts
- **For production** - set up email service (SendGrid, Firebase Extensions, etc.)
- Test accounts won't receive real emails
- Console logs show what would be sent

---

**Ready to test? Delete the old account and start fresh!** 🏀
