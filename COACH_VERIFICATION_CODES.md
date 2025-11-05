# Coach Verification Codes

## Active Codes

These codes allow users to register as coaches in the Basketball Coach app.

### Current Valid Codes:
1. **COACH2024** - General coach access
2. **PILOT2024** - For pilot program coaches
3. **BBALL2024** - Alternative access code

---

## How to Use

### For Coaches:
1. Download the Basketball Coach app
2. Register with email
3. Verify email with 6-digit code
4. Select "Coach" role
5. Enter one of the verification codes above
6. Complete coach onboarding

### For You (Admin):
Share these codes with verified coaches only. Codes are case-insensitive (users can enter in any case).

---

## Adding New Codes

To add new coach verification codes:

1. Open `/app/CoachVerificationScreen.tsx`
2. Find the `VALID_COACH_CODES` array (around line 12)
3. Add new codes to the array:
   ```typescript
   const VALID_COACH_CODES = [
     'COACH2024',
     'PILOT2024',
     'BBALL2024',
     'YOURNEWCODE',  // Add new codes here
   ];
   ```
4. Rebuild the app

---

## Security Notes

- Codes are stored in the app code (not in Firebase for the pilot)
- For production, move codes to Firebase Firestore for better management
- Each coach's verification is logged in their user document with:
  - `coachVerificationCode`: The code they used
  - `coachVerifiedAt`: Timestamp of verification

---

## Future Improvements

For production deployment, consider:
1. **Single-use codes** - Generate unique codes per coach
2. **Expiring codes** - Set expiration dates
3. **Firebase storage** - Store codes in Firestore for easy management
4. **Admin dashboard** - Create/revoke codes through a web interface
5. **Email invites** - Send codes directly via email

---

## Support

If a coach needs help with verification:
- Contact: shaharxron23@gmail.com
- Provide them with one of the active codes above
