/**
 * Migration script to convert old XP system to new per-level system
 * Run this once to migrate existing user data
 */

import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Migrate a user from old cumulative XP system to new per-level system
 */
export async function migrateUserXPSystem(userId: string): Promise<void> {
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  const statsSnap = await getDoc(statsRef);

  if (!statsSnap.exists()) {
    console.log('No stats found for user', userId);
    return;
  }

  const data = statsSnap.data();

  // If already migrated (has currentLevelXP field), skip
  if (data.currentLevelXP !== undefined) {
    console.log('User already migrated:', userId);
    return;
  }

  // Reset to level 1, keep total XP for historical purposes
  const totalXP = data.xp || 0;

  await updateDoc(statsRef, {
    xp: totalXP, // Keep total XP earned (for stats)
    level: 1, // Reset to level 1
    currentLevelXP: 0, // Start fresh at level 1
  });

  console.log(`✅ Migrated user ${userId}: Reset to Level 1 with ${totalXP} total XP earned`);
}

/**
 * Reset current user's XP system (for testing)
 */
export async function resetCurrentUserXP(userId: string): Promise<void> {
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');

  await updateDoc(statsRef, {
    xp: 0,
    level: 1,
    currentLevelXP: 0,
  });

  console.log(`✅ Reset user ${userId} to Level 1 with 0 XP`);
}
