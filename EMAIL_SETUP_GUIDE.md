# Email Setup Guide - Basketball Coach App

## Current Status: Testing Mode ⚠️

**The app is currently in TESTING MODE for email verification.**

- ✅ Verification codes are generated and stored in Firebase
- ✅ Codes are shown in Alerts (visible to user during testing)
- ❌ **Emails are NOT actually sent**
- ⚠️ Console logs show what the email would contain

---

## For Production: Setup Real Email Sending

Before launching to users, you MUST set up a real email service. Here are your options:

---

## Option 1: Firebase Extensions - Trigger Email (Recommended for Beginners)

**Pros:**
- ✅ Easy setup (no coding required)
- ✅ Integrates directly with Firebase
- ✅ Free tier available
- ✅ Uses SendGrid or similar providers

**Setup Steps:**

1. **Go to Firebase Console**
   - https://console.firebase.google.com
   - Select your project: `basketball-coach-app-6e2a2`

2. **Install Extension**
   - Go to "Extensions" in left menu
   - Click "Install Extension"
   - Search for "Trigger Email"
   - Click "Install"

3. **Configure Extension**
   - SMTP Connection URI: Get from SendGrid/Mailgun/SMTP2GO
   - Default FROM address: `basketball-coach-app@gmail.com` (or your email)
   - Default REPLY-TO address: `shaharxron23@gmail.com`

4. **Update Your Code**
   - In `utils/emailVerification.ts`, replace the sendVerificationCodeEmail function:

   ```typescript
   import { collection, addDoc } from 'firebase/firestore';

   export async function sendVerificationCodeEmail(
     email: string,
     code: string
   ): Promise<{ showCodeInAlert: boolean; code: string }> {
     try {
       await addDoc(collection(db, 'mail'), {
         to: [email],
         message: {
           subject: 'קוד אימות - Basketball Coach',
           html: `
             <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
               <h2 style="color: #F97316;">קוד האימות שלך</h2>
               <p>הזן את הקוד הבא באפליקציית Basketball Coach:</p>
               <div style="background-color: #FFF7ED; border: 2px solid #F97316; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
                 <h1 style="font-size: 36px; letter-spacing: 8px; color: #F97316; margin: 0;">${formatVerificationCode(code)}</h1>
               </div>
               <p>הקוד תקף ל-15 דקות.</p>
               <p style="color: #6B7280; font-size: 14px;">אם לא ביקשת קוד זה, התעלם מאימייל זה.</p>
             </div>
           `,
         },
       });

       // Production mode - don't show code in alert
       return { showCodeInAlert: false, code: '' };
     } catch (error) {
       console.error('Error sending email:', error);
       throw error;
     }
   }
   ```

**Cost:** Free tier: 200 emails/day

---

## Option 2: SendGrid (Recommended for Production)

**Pros:**
- ✅ Professional email service
- ✅ Great deliverability
- ✅ Free tier: 100 emails/day
- ✅ Email analytics

**Setup Steps:**

1. **Create SendGrid Account**
   - Go to https://sendgrid.com
   - Sign up for free account
   - Verify your account

2. **Get API Key**
   - Go to Settings > API Keys
   - Create API Key with "Mail Send" permissions
   - Copy the key (you won't see it again!)

3. **Install SendGrid Package**
   ```bash
   npm install @sendgrid/mail
   ```

4. **Store API Key in Environment**
   - Create `.env` file:
   ```
   SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
   ```
   - Add to `.gitignore` to keep it secret

5. **Update Code**
   ```typescript
   import sgMail from '@sendgrid/mail';

   sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

   export async function sendVerificationCodeEmail(
     email: string,
     code: string
   ): Promise<{ showCodeInAlert: boolean; code: string }> {
     const msg = {
       to: email,
       from: 'basketball-coach-app@gmail.com', // Use your verified sender
       subject: 'קוד אימות - Basketball Coach',
       html: `
         <div style="font-family: Arial, sans-serif; padding: 20px;">
           <h2>קוד האימות שלך</h2>
           <h1 style="font-size: 32px; letter-spacing: 5px;">${formatVerificationCode(code)}</h1>
           <p>הקוד תקף ל-15 דקות.</p>
         </div>
       `,
     };

     await sgMail.send(msg);
     return { showCodeInAlert: false, code: '' };
   }
   ```

**Cost:** Free: 100 emails/day, Paid: from $19.95/month

---

## Option 3: Resend (Modern Alternative)

**Pros:**
- ✅ Developer-friendly
- ✅ Simple API
- ✅ Free tier: 3,000 emails/month
- ✅ Great for React apps

**Setup:**

1. Sign up at https://resend.com
2. Get API key
3. Install: `npm install resend`
4. Use similar to SendGrid above

**Cost:** Free: 3,000 emails/month, Paid: from $20/month

---

## Option 4: AWS SES (Best for Scale)

**Pros:**
- ✅ Very cheap at scale
- ✅ Highly reliable
- ✅ Unlimited sending (after verification)

**Cons:**
- ❌ More complex setup
- ❌ Requires AWS account

**Cost:** $0.10 per 1,000 emails

---

## Testing Email Setup

Before going to production:

1. **Test with your own email**
   ```typescript
   await sendVerificationCodeEmail('shaharxron23@gmail.com', '123456');
   ```

2. **Check spam folder** - Make sure emails aren't going to spam

3. **Test on multiple providers**
   - Gmail
   - Outlook/Hotmail
   - Yahoo
   - ProtonMail

4. **Verify email template** - Make sure Hebrew text displays correctly

---

## Checklist Before Production

- [ ] Email service configured and tested
- [ ] Sender email verified with provider
- [ ] Changed `showCodeInAlert` to `false` in production
- [ ] Tested emails arrive in inbox (not spam)
- [ ] Hebrew text displays correctly
- [ ] Links and formatting work on mobile
- [ ] Tested with multiple email providers
- [ ] Set up email monitoring/alerts
- [ ] Added error handling for failed emails

---

## Recommended: Option 1 (Firebase Extension)

For your pilot launch, I recommend **Firebase Extension - Trigger Email**:
- ✅ Easiest to set up
- ✅ No coding required
- ✅ Works well with your existing Firebase setup
- ✅ Free tier should cover pilot testing
- ✅ Can upgrade later if needed

---

## Need Help?

Contact: shaharxron23@gmail.com
