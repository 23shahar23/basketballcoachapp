/**
 * Streak Tracking System
 * Handles daily workout streaks and milestone rewards
 */

import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { awardXP } from './gamification';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastWorkoutDate: string | null; // YYYY-MM-DD
  streakFreezes: number;
  lastStreakFreezeDate: string | null;
}

/**
 * Get today's date in YYYY-MM-DD format
 */
function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Get yesterday's date in YYYY-MM-DD format
 */
function getYesterdayString(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split('T')[0];
}

/**
 * Check if two dates are consecutive days
 */
function areConsecutiveDays(date1: string, date2: string): boolean {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 1;
}

/**
 * Calculate days between two dates
 */
function daysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Get streak bonus XP for milestones
 */
export function getStreakBonusXP(streakDays: number): number {
  if (streakDays === 3) return 10;
  if (streakDays === 7) return 50;
  if (streakDays === 14) return 100;
  if (streakDays === 30) return 250;
  if (streakDays === 50) return 500;
  if (streakDays === 100) return 1000;
  return 0;
}

/**
 * Get streak milestone message
 */
export function getStreakMilestoneMessage(streakDays: number): string | null {
  if (streakDays === 3) return '🔥 רצף של 3 ימים! אתה בדרך!';
  if (streakDays === 7) return '🔥 שבוע שלם! עבודה מדהימה!';
  if (streakDays === 14) return '🔥 שבועיים רצוף! אתה מדהים!';
  if (streakDays === 30) return '🔥 חודש שלם! אלוף אמיתי!';
  if (streakDays === 50) return '🔥 50 ימים! בלתי יאומן!';
  if (streakDays === 100) return '🏆 100 ימים!!! אתה אגדה חיה!';
  return null;
}

/**
 * Update user's streak after completing a workout
 */
export async function updateStreak(userId: string): Promise<{
  newStreak: number;
  milestoneReached: boolean;
  milestoneMessage: string | null;
  bonusXP: number;
}> {
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  let statsSnap = await getDoc(statsRef);

  // Initialize stats if they don't exist
  if (!statsSnap.exists()) {
    const { initializeUserStats } = await import('./gamification');
    await initializeUserStats(userId);
    statsSnap = await getDoc(statsRef);
    if (!statsSnap.exists()) {
      throw new Error('Failed to initialize user stats');
    }
  }

  const stats = statsSnap.data() as StreakData;
  const today = getTodayString();
  const yesterday = getYesterdayString();

  let newStreak = stats.currentStreak || 0;
  const lastWorkoutDate = stats.lastWorkoutDate;

  // If already worked out today, don't update streak
  if (lastWorkoutDate === today) {
    return {
      newStreak,
      milestoneReached: false,
      milestoneMessage: null,
      bonusXP: 0,
    };
  }

  // Check if continuing streak
  if (!lastWorkoutDate) {
    // First workout ever
    newStreak = 1;
  } else if (lastWorkoutDate === yesterday) {
    // Continuing streak
    newStreak += 1;
  } else if (daysBetween(lastWorkoutDate, today) > 1) {
    // Streak broken
    newStreak = 1;
  }

  // Update longest streak if needed
  const longestStreak = Math.max(stats.longestStreak || 0, newStreak);

  // Check for milestone
  const bonusXP = getStreakBonusXP(newStreak);
  const milestoneMessage = getStreakMilestoneMessage(newStreak);
  const milestoneReached = bonusXP > 0;

  // Update database
  await updateDoc(statsRef, {
    currentStreak: newStreak,
    longestStreak,
    lastWorkoutDate: today,
  });

  // Award bonus XP if milestone reached
  if (bonusXP > 0) {
    await awardXP(userId, bonusXP, `streak_milestone_${newStreak}`);
    console.log(`🔥 Streak milestone! Awarded ${bonusXP} bonus XP`);
  }

  return {
    newStreak,
    milestoneReached,
    milestoneMessage,
    bonusXP,
  };
}

/**
 * Check if user's streak is at risk (no workout today)
 */
export async function isStreakAtRisk(userId: string): Promise<boolean> {
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  const statsSnap = await getDoc(statsRef);

  if (!statsSnap.exists()) return false;

  const stats = statsSnap.data();
  const today = getTodayString();
  const yesterday = getYesterdayString();

  // Streak is at risk if:
  // 1. User has an active streak (> 0)
  // 2. Last workout was yesterday
  // 3. Haven't worked out today yet
  return (
    stats.currentStreak > 0 &&
    stats.lastWorkoutDate === yesterday &&
    stats.lastWorkoutDate !== today
  );
}

/**
 * Use a streak freeze to preserve streak
 */
export async function useStreakFreeze(userId: string): Promise<{
  success: boolean;
  message: string;
}> {
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  const statsSnap = await getDoc(statsRef);

  if (!statsSnap.exists()) {
    return { success: false, message: 'משתמש לא נמצא' };
  }

  const stats = statsSnap.data();

  // Check if user has streak freezes available
  if ((stats.streakFreezes || 0) <= 0) {
    return { success: false, message: 'אין לך Streak Freeze זמין' };
  }

  // Check if already used freeze today
  const today = getTodayString();
  if (stats.lastStreakFreezeDate === today) {
    return { success: false, message: 'כבר השתמשת ב-Freeze היום' };
  }

  // Use the freeze
  await updateDoc(statsRef, {
    streakFreezes: (stats.streakFreezes || 1) - 1,
    lastStreakFreezeDate: today,
    lastWorkoutDate: today, // Extend the streak
  });

  return {
    success: true,
    message: '🧊 Streak Freeze הופעל! הרצף שלך שמור!',
  };
}

/**
 * Get user's current streak info
 */
export async function getStreakInfo(userId: string): Promise<StreakData | null> {
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  const statsSnap = await getDoc(statsRef);

  if (!statsSnap.exists()) return null;

  const stats = statsSnap.data();

  return {
    currentStreak: stats.currentStreak || 0,
    longestStreak: stats.longestStreak || 0,
    lastWorkoutDate: stats.lastWorkoutDate || null,
    streakFreezes: stats.streakFreezes || 0,
    lastStreakFreezeDate: stats.lastStreakFreezeDate || null,
  };
}

/**
 * Get streak emoji based on streak count
 */
export function getStreakEmoji(streakDays: number): string {
  if (streakDays === 0) return '⚪';
  if (streakDays < 7) return '🔥'; // Orange flame
  if (streakDays < 14) return '🔥'; // Red flame
  if (streakDays < 30) return '🔥'; // Gold flame
  return '🏆'; // Trophy for 30+ days
}

/**
 * Get streak color based on count
 */
export function getStreakColor(streakDays: number): string {
  if (streakDays === 0) return '#9ca3af'; // Gray
  if (streakDays < 7) return '#f97316'; // Orange
  if (streakDays < 14) return '#ef4444'; // Red
  if (streakDays < 30) return '#eab308'; // Gold
  return '#8b5cf6'; // Purple for 30+ days
}
