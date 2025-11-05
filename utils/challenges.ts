/**
 * Challenge System
 * Handles challenge tracking, completion, and rewards
 */

import { collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { awardXP } from './gamification';
import { unlockBadge, BADGES } from './badges';

export type ChallengeType = 'daily' | 'weekly' | 'special';
export type ChallengeDifficulty = 'easy' | 'medium' | 'hard';

export interface Challenge {
  id: string;
  type: ChallengeType;
  title: string;
  description: string;
  progress: number;
  target: number;
  xpReward: number;
  badgeReward?: string; // Badge ID
  completed: boolean;
  expiresAt?: Date;
  difficulty: ChallengeDifficulty;
  requirement: {
    type: 'workout_count' | 'workout_minutes' | 'video_count' | 'category_count' | 'xp_earned' | 'streak_days' | 'leaderboard_position';
    category?: string;
  };
}

/**
 * Default challenges that reset daily or weekly
 */
export const DEFAULT_DAILY_CHALLENGES: Omit<Challenge, 'id' | 'progress' | 'completed' | 'expiresAt'>[] = [
  {
    type: 'daily',
    title: 'צעד ראשון',
    description: 'השלם אימון אחד היום',
    target: 1,
    xpReward: 50,
    difficulty: 'easy',
    requirement: { type: 'workout_count' },
  },
  {
    type: 'daily',
    title: 'רק עוד 10 דקות',
    description: 'התאמן לפחות 10 דקות',
    target: 10,
    xpReward: 30,
    difficulty: 'easy',
    requirement: { type: 'workout_minutes' },
  },
  {
    type: 'daily',
    title: 'גיבור סרטונים',
    description: 'צפה ב-3 סרטוני אימון',
    target: 3,
    xpReward: 40,
    difficulty: 'easy',
    requirement: { type: 'video_count' },
  },
];

export const DEFAULT_WEEKLY_CHALLENGES: Omit<Challenge, 'id' | 'progress' | 'completed' | 'expiresAt'>[] = [
  {
    type: 'weekly',
    title: 'מלך הזריקות',
    description: 'השלם 5 אימוני זריקות השבוע',
    target: 5,
    xpReward: 200,
    badgeReward: 'shooting_master',
    difficulty: 'medium',
    requirement: { type: 'category_count', category: 'shooting' },
  },
  {
    type: 'weekly',
    title: 'שובר שיאים',
    description: 'צבור 500 XP השבוע',
    target: 500,
    xpReward: 150,
    difficulty: 'medium',
    requirement: { type: 'xp_earned' },
  },
  {
    type: 'weekly',
    title: 'גיבור הקבוצה',
    description: 'היה בין 3 המובילים בליגה השבועית',
    target: 1,
    xpReward: 250,
    badgeReward: 'team_star',
    difficulty: 'hard',
    requirement: { type: 'leaderboard_position' },
  },
];

export const SPECIAL_CHALLENGES: Omit<Challenge, 'id' | 'progress' | 'completed' | 'expiresAt'>[] = [
  {
    type: 'special',
    title: 'אתגר סוף השבוע',
    description: 'השלם 3 אימונים ביום שישי-שבת',
    target: 3,
    xpReward: 300,
    badgeReward: 'weekend_warrior',
    difficulty: 'hard',
    requirement: { type: 'workout_count' },
  },
  {
    type: 'special',
    title: 'אלוף הרצף',
    description: 'שמור על רצף של 7 ימים',
    target: 7,
    xpReward: 400,
    badgeReward: 'streak_king',
    difficulty: 'hard',
    requirement: { type: 'streak_days' },
  },
];

/**
 * Get user's active challenges
 */
export async function getUserChallenges(userId: string): Promise<Challenge[]> {
  const challengesRef = collection(db, 'users', userId, 'challenges');
  const challengesSnap = await getDocs(challengesRef);

  const challenges: Challenge[] = [];

  challengesSnap.forEach((doc) => {
    const data = doc.data();
    challenges.push({
      id: doc.id,
      type: data.type,
      title: data.title,
      description: data.description,
      progress: data.progress || 0,
      target: data.target,
      xpReward: data.xpReward,
      badgeReward: data.badgeReward,
      completed: data.completed || false,
      expiresAt: data.expiresAt?.toDate(),
      difficulty: data.difficulty,
      requirement: data.requirement,
    });
  });

  return challenges;
}

/**
 * Initialize default challenges for a new user or reset expired ones
 */
export async function initializeChallenges(userId: string): Promise<void> {
  const now = new Date();
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  const weekEnd = new Date(now);
  weekEnd.setDate(now.getDate() + (7 - now.getDay())); // End of week (Sunday)
  weekEnd.setHours(23, 59, 59, 999);

  // Initialize daily challenges
  for (let i = 0; i < DEFAULT_DAILY_CHALLENGES.length; i++) {
    const challenge = DEFAULT_DAILY_CHALLENGES[i];
    const challengeRef = doc(db, 'users', userId, 'challenges', `daily_${i}`);
    const challengeSnap = await getDoc(challengeRef);

    // Create or reset if expired
    if (!challengeSnap.exists() || (challengeSnap.data().expiresAt?.toDate() < now)) {
      await setDoc(challengeRef, {
        ...challenge,
        progress: 0,
        completed: false,
        expiresAt: Timestamp.fromDate(todayEnd),
        createdAt: Timestamp.now(),
      });
    }
  }

  // Initialize weekly challenges
  for (let i = 0; i < DEFAULT_WEEKLY_CHALLENGES.length; i++) {
    const challenge = DEFAULT_WEEKLY_CHALLENGES[i];
    const challengeRef = doc(db, 'users', userId, 'challenges', `weekly_${i}`);
    const challengeSnap = await getDoc(challengeRef);

    if (!challengeSnap.exists() || (challengeSnap.data().expiresAt?.toDate() < now)) {
      await setDoc(challengeRef, {
        ...challenge,
        progress: 0,
        completed: false,
        expiresAt: Timestamp.fromDate(weekEnd),
        createdAt: Timestamp.now(),
      });
    }
  }

  // Initialize special challenges (don't expire automatically)
  for (let i = 0; i < SPECIAL_CHALLENGES.length; i++) {
    const challenge = SPECIAL_CHALLENGES[i];
    const challengeRef = doc(db, 'users', userId, 'challenges', `special_${i}`);
    const challengeSnap = await getDoc(challengeRef);

    if (!challengeSnap.exists()) {
      await setDoc(challengeRef, {
        ...challenge,
        progress: 0,
        completed: false,
        createdAt: Timestamp.now(),
      });
    }
  }
}

/**
 * Update challenge progress
 */
export async function updateChallengeProgress(
  userId: string,
  challengeId: string,
  newProgress: number
): Promise<{ completed: boolean; challenge: Challenge | null }> {
  const challengeRef = doc(db, 'users', userId, 'challenges', challengeId);
  const challengeSnap = await getDoc(challengeRef);

  if (!challengeSnap.exists()) {
    return { completed: false, challenge: null };
  }

  const challenge = challengeSnap.data() as Challenge;

  // Update progress
  await updateDoc(challengeRef, {
    progress: newProgress,
  });

  // Check if completed
  if (newProgress >= challenge.target && !challenge.completed) {
    await completeChallenge(userId, challengeId);
    return {
      completed: true,
      challenge: { ...challenge, progress: newProgress, completed: true }
    };
  }

  return {
    completed: false,
    challenge: { ...challenge, progress: newProgress }
  };
}

/**
 * Complete a challenge and award rewards
 */
export async function completeChallenge(userId: string, challengeId: string): Promise<void> {
  const challengeRef = doc(db, 'users', userId, 'challenges', challengeId);
  const challengeSnap = await getDoc(challengeRef);

  if (!challengeSnap.exists()) {
    return;
  }

  const challenge = challengeSnap.data() as Challenge;

  if (challenge.completed) {
    return; // Already completed
  }

  // Mark as completed
  await updateDoc(challengeRef, {
    completed: true,
    completedAt: Timestamp.now(),
  });

  // Award XP
  await awardXP(userId, challenge.xpReward, 'challenge_completion');

  // Award badge if applicable
  if (challenge.badgeReward) {
    await unlockBadge(userId, challenge.badgeReward);
  }

  console.log(`✅ Challenge completed: ${challenge.title} for user ${userId}`);
}

/**
 * Check and update all challenges based on current stats
 */
export async function checkAndUpdateChallenges(userId: string): Promise<Challenge[]> {
  // First, initialize challenges if needed
  await initializeChallenges(userId);

  const challenges = await getUserChallenges(userId);
  const completedChallenges: Challenge[] = [];

  // Load user stats
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  const statsSnap = await getDoc(statsRef);
  const stats = statsSnap.exists() ? statsSnap.data() : {};

  for (const challenge of challenges) {
    if (challenge.completed) continue;

    let currentProgress = 0;

    switch (challenge.requirement.type) {
      case 'workout_count':
        // Count workouts today or this week based on challenge type
        const workoutsRef = collection(db, 'users', userId, 'workouts');
        const timeFrame = challenge.type === 'daily' ? getStartOfDay() : getStartOfWeek();
        const workoutsQuery = query(workoutsRef, where('completedAt', '>=', Timestamp.fromDate(timeFrame)));
        const workoutsSnap = await getDocs(workoutsQuery);
        currentProgress = workoutsSnap.size;
        break;

      case 'workout_minutes':
        // Sum minutes from workouts today
        const minutesRef = collection(db, 'users', userId, 'workouts');
        const todayStart = getStartOfDay();
        const minutesQuery = query(minutesRef, where('completedAt', '>=', Timestamp.fromDate(todayStart)));
        const minutesSnap = await getDocs(minutesQuery);
        currentProgress = minutesSnap.docs.reduce((sum, doc) => sum + (doc.data().duration || 0), 0);
        break;

      case 'category_count':
        // Count workouts in specific category this week
        const categoryRef = collection(db, 'users', userId, 'workouts');
        const weekStart = getStartOfWeek();
        const categoryQuery = query(
          categoryRef,
          where('category', '==', challenge.requirement.category),
          where('completedAt', '>=', Timestamp.fromDate(weekStart))
        );
        const categorySnap = await getDocs(categoryQuery);
        currentProgress = categorySnap.size;
        break;

      case 'xp_earned':
        // XP earned this week (would need to track weekly XP separately)
        // For now, use a placeholder
        currentProgress = stats.weeklyXP || 0;
        break;

      case 'streak_days':
        currentProgress = stats.currentStreak || 0;
        break;

      case 'video_count':
        // Count videos watched today (would need tracking)
        // For now, use a placeholder
        currentProgress = stats.todayVideos || 0;
        break;

      case 'leaderboard_position':
        // Would need team leaderboard logic
        // For now, use a placeholder
        currentProgress = 0;
        break;
    }

    // Update if progress changed
    if (currentProgress !== challenge.progress) {
      const result = await updateChallengeProgress(userId, challenge.id, currentProgress);
      if (result.completed && result.challenge) {
        completedChallenges.push(result.challenge);
      }
    }
  }

  return completedChallenges;
}

/**
 * Helper functions for date calculations
 */
function getStartOfDay(): Date {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

function getStartOfWeek(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day; // Start of week (Sunday)
  const startOfWeek = new Date(now);
  startOfWeek.setDate(diff);
  startOfWeek.setHours(0, 0, 0, 0);
  return startOfWeek;
}

/**
 * Get challenge type color
 */
export function getChallengeTypeColor(type: ChallengeType): string {
  switch (type) {
    case 'daily':
      return '#3B82F6';
    case 'weekly':
      return '#8B5CF6';
    case 'special':
      return '#F59E0B';
  }
}

/**
 * Get challenge difficulty color
 */
export function getChallengeDifficultyColor(difficulty: ChallengeDifficulty): string {
  switch (difficulty) {
    case 'easy':
      return '#10B981';
    case 'medium':
      return '#F59E0B';
    case 'hard':
      return '#EF4444';
  }
}

/**
 * Format time until expiration
 */
export function getTimeUntilExpiration(expiresAt?: Date): string {
  if (!expiresAt) return '';

  const now = new Date();
  const diff = expiresAt.getTime() - now.getTime();

  if (diff <= 0) return 'פג תוקף';

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} ${days === 1 ? 'יום' : 'ימים'}`;
  } else {
    return `${hours} ${hours === 1 ? 'שעה' : 'שעות'}`;
  }
}
