/**
 * Email Verification with Code
 * Generates and validates 6-digit verification codes
 */

import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Generate a random 6-digit verification code
 */
export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Store verification code in Firestore
 */
export async function storeVerificationCode(
  userId: string,
  email: string,
  code: string
): Promise<void> {
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 15); // Expires in 15 minutes

  await setDoc(doc(db, 'emailVerifications', userId), {
    userId,
    email,
    code,
    createdAt: new Date(),
    expiresAt,
    attempts: 0,
  });

  console.log(`✅ Verification code stored for ${email}: ${code}`);
}

/**
 * Verify the code entered by user
 */
export async function verifyCode(
  userId: string,
  enteredCode: string
): Promise<{ success: boolean; message: string }> {
  try {
    const verificationDoc = await getDoc(doc(db, 'emailVerifications', userId));

    if (!verificationDoc.exists()) {
      return {
        success: false,
        message: 'לא נמצא קוד אימות. אנא בקש קוד חדש.',
      };
    }

    const data = verificationDoc.data();

    // Check if code expired
    const expiresAt = data.expiresAt.toDate();
    if (new Date() > expiresAt) {
      await deleteDoc(doc(db, 'emailVerifications', userId));
      return {
        success: false,
        message: 'הקוד פג תוקף. אנא בקש קוד חדש.',
      };
    }

    // Check attempts (max 5)
    if (data.attempts >= 5) {
      await deleteDoc(doc(db, 'emailVerifications', userId));
      return {
        success: false,
        message: 'חרגת ממספר הניסיונות המותר. אנא בקש קוד חדש.',
      };
    }

    // Check if code matches
    if (data.code !== enteredCode) {
      // Increment attempts
      await setDoc(
        doc(db, 'emailVerifications', userId),
        { attempts: data.attempts + 1 },
        { merge: true }
      );

      return {
        success: false,
        message: `קוד שגוי. נותרו ${5 - data.attempts - 1} ניסיונות.`,
      };
    }

    // Success! Delete the verification document
    await deleteDoc(doc(db, 'emailVerifications', userId));

    return {
      success: true,
      message: 'האימייל אומת בהצלחה!',
    };
  } catch (error) {
    console.error('Error verifying code:', error);
    return {
      success: false,
      message: 'שגיאה באימות הקוד. אנא נסה שוב.',
    };
  }
}

/**
 * Delete verification code (for resending)
 */
export async function deleteVerificationCode(userId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'emailVerifications', userId));
  } catch (error) {
    console.error('Error deleting verification code:', error);
  }
}

/**
 * Format verification code for display (XXX-XXX)
 */
export function formatVerificationCode(code: string): string {
  if (code.length !== 6) return code;
  return `${code.slice(0, 3)}-${code.slice(3)}`;
}

/**
 * Send verification email with code
 * Note: This uses Firebase's sendEmailVerification for now,
 * but in production you should use a proper email service like SendGrid
 */
export async function sendVerificationCodeEmail(
  email: string,
  code: string
): Promise<{ showCodeInAlert: boolean; code: string }> {
  // For now, we'll just log it and return the code to show in Alert (TESTING ONLY)
  // In production, integrate with SendGrid, AWS SES, or Firebase Extensions
  console.log(`
    📧 Verification Email
    To: ${email}

    קוד האימות שלך הוא:

    ${formatVerificationCode(code)}

    הקוד תקף ל-15 דקות.

    אם לא ביקשת קוד זה, התעלם מאימייל זה.
  `);

  // TESTING MODE: Return code to show in alert
  // TODO: In production, replace with actual email service and return { showCodeInAlert: false, code: '' }
  return { showCodeInAlert: true, code: formatVerificationCode(code) };

  // TODO: In production, replace above with actual email service:
  // await sendEmail({
  //   to: email,
  //   subject: 'קוד אימות - Basketball Coach',
  //   html: `
  //     <h2>קוד האימות שלך</h2>
  //     <p>הזן את הקוד הבא באפליקציה:</p>
  //     <h1 style="font-size: 32px; letter-spacing: 5px;">${formatVerificationCode(code)}</h1>
  //     <p>הקוד תקף ל-15 דקות.</p>
  //   `
  // });
  // return { showCodeInAlert: false, code: '' };
}
