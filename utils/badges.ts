/**
 * Badge System
 * Handles badge definitions, unlock logic, and rewards
 */

import { collection, doc, getDoc, getDocs, setDoc, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { getUserStats } from './gamification';
import { sendAchievementNotification } from './notifications';

export type BadgeCategory = 'milestone' | 'streak' | 'skill' | 'special' | 'secret';
export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Badge {
  id: string;
  name: string;
  nameHe: string;
  description: string;
  descriptionHe: string;
  category: BadgeCategory;
  rarity: BadgeRarity;
  emoji: string;
  requirement: {
    type: 'workout_count' | 'streak_days' | 'category_count' | 'level' | 'special';
    value: number;
    category?: string; // For skill badges
  };
  isSecret: boolean;
}

/**
 * All available badges in the app
 */
export const BADGES: Badge[] = [
  // Milestone Badges
  {
    id: 'first_workout',
    name: 'First Workout',
    nameHe: 'אימון ראשון',
    description: 'Complete your first workout',
    descriptionHe: 'השלם את האימון הראשון שלך',
    category: 'milestone',
    rarity: 'common',
    emoji: '🎯',
    requirement: { type: 'workout_count', value: 1 },
    isSecret: false,
  },
  {
    id: 'club_10',
    name: '10 Club',
    nameHe: 'מועדון ה-10',
    description: 'Complete 10 workouts',
    descriptionHe: 'השלם 10 אימונים',
    category: 'milestone',
    rarity: 'common',
    emoji: '🔟',
    requirement: { type: 'workout_count', value: 10 },
    isSecret: false,
  },
  {
    id: 'club_25',
    name: '25 Club',
    nameHe: 'מועדון ה-25',
    description: 'Complete 25 workouts',
    descriptionHe: 'השלם 25 אימונים',
    category: 'milestone',
    rarity: 'rare',
    emoji: '🎖️',
    requirement: { type: 'workout_count', value: 25 },
    isSecret: false,
  },
  {
    id: 'club_50',
    name: '50 Club',
    nameHe: 'מועדון ה-50',
    description: 'Complete 50 workouts',
    descriptionHe: 'השלם 50 אימונים',
    category: 'milestone',
    rarity: 'epic',
    emoji: '⭐',
    requirement: { type: 'workout_count', value: 50 },
    isSecret: false,
  },
  {
    id: 'club_100',
    name: '100 Club',
    nameHe: 'מועדון ה-100',
    description: 'Complete 100 workouts',
    descriptionHe: 'השלם 100 אימונים',
    category: 'milestone',
    rarity: 'legendary',
    emoji: '💯',
    requirement: { type: 'workout_count', value: 100 },
    isSecret: false,
  },

  // Streak Badges
  {
    id: 'streak_3',
    name: 'Hot Streak',
    nameHe: 'רצף לוהט',
    description: '3 day streak',
    descriptionHe: 'רצף של 3 ימים',
    category: 'streak',
    rarity: 'common',
    emoji: '🔥',
    requirement: { type: 'streak_days', value: 3 },
    isSecret: false,
  },
  {
    id: 'streak_7',
    name: 'Week Warrior',
    nameHe: 'לוחם השבוע',
    description: '7 day streak',
    descriptionHe: 'רצף של 7 ימים',
    category: 'streak',
    rarity: 'rare',
    emoji: '🔥',
    requirement: { type: 'streak_days', value: 7 },
    isSecret: false,
  },
  {
    id: 'streak_14',
    name: 'Burning Month',
    nameHe: 'חודש בוער',
    description: '14 day streak',
    descriptionHe: 'רצף של 14 ימים',
    category: 'streak',
    rarity: 'epic',
    emoji: '🔥',
    requirement: { type: 'streak_days', value: 14 },
    isSecret: false,
  },
  {
    id: 'streak_30',
    name: 'Unstoppable',
    nameHe: 'בלתי עצור',
    description: '30 day streak',
    descriptionHe: 'רצף של 30 ימים',
    category: 'streak',
    rarity: 'legendary',
    emoji: '🏆',
    requirement: { type: 'streak_days', value: 30 },
    isSecret: false,
  },

  // Skill Badges - Shooting
  {
    id: 'shooter_beginner',
    name: 'Sharp Shooter',
    nameHe: 'קלע מדויק',
    description: 'Complete 5 shooting workouts',
    descriptionHe: 'השלם 5 אימוני זריקות',
    category: 'skill',
    rarity: 'common',
    emoji: '🎯',
    requirement: { type: 'category_count', value: 5, category: 'shooting' },
    isSecret: false,
  },
  {
    id: 'shooter_expert',
    name: 'Shooting Expert',
    nameHe: 'מומחה זריקות',
    description: 'Complete 15 shooting workouts',
    descriptionHe: 'השלם 15 אימוני זריקות',
    category: 'skill',
    rarity: 'epic',
    emoji: '🎯',
    requirement: { type: 'category_count', value: 15, category: 'shooting' },
    isSecret: false,
  },

  // Skill Badges - Dribbling
  {
    id: 'dribbler',
    name: 'Dribble King',
    nameHe: 'מלך הדריבל',
    description: 'Complete 10 dribbling workouts',
    descriptionHe: 'השלם 10 אימוני דריבל',
    category: 'skill',
    rarity: 'rare',
    emoji: '🏀',
    requirement: { type: 'category_count', value: 10, category: 'dribbling' },
    isSecret: false,
  },

  // Skill Badges - Defense
  {
    id: 'defender',
    name: 'Ultimate Defender',
    nameHe: 'מגן אולטימטיבי',
    description: 'Complete 10 defense workouts',
    descriptionHe: 'השלם 10 אימוני הגנה',
    category: 'skill',
    rarity: 'rare',
    emoji: '🛡️',
    requirement: { type: 'category_count', value: 10, category: 'defense' },
    isSecret: false,
  },

  // Skill Badges - Fitness
  {
    id: 'fitness_warrior',
    name: 'Fitness Warrior',
    nameHe: 'לוחם הכושר',
    description: 'Complete 10 fitness workouts',
    descriptionHe: 'השלם 10 אימוני כושר',
    category: 'skill',
    rarity: 'rare',
    emoji: '💪',
    requirement: { type: 'category_count', value: 10, category: 'fitness' },
    isSecret: false,
  },

  // Level Badges
  {
    id: 'level_10',
    name: 'Rising Star',
    nameHe: 'כוכב עולה',
    description: 'Reach level 10',
    descriptionHe: 'הגע לרמה 10',
    category: 'milestone',
    rarity: 'rare',
    emoji: '⭐',
    requirement: { type: 'level', value: 10 },
    isSecret: false,
  },
  {
    id: 'level_20',
    name: 'MVP',
    nameHe: 'שחקן מצטיין',
    description: 'Reach level 20',
    descriptionHe: 'הגע לרמה 20',
    category: 'milestone',
    rarity: 'epic',
    emoji: '🏅',
    requirement: { type: 'level', value: 20 },
    isSecret: false,
  },
  {
    id: 'level_30',
    name: 'Legend',
    nameHe: 'אגדה',
    description: 'Reach level 30',
    descriptionHe: 'הגע לרמה 30',
    category: 'milestone',
    rarity: 'legendary',
    emoji: '👑',
    requirement: { type: 'level', value: 30 },
    isSecret: false,
  },

  // Special Badges
  {
    id: 'night_owl',
    name: 'Night Owl',
    nameHe: 'ינשוף לילה',
    description: 'Complete a workout after 10 PM',
    descriptionHe: 'השלם אימון אחרי 22:00',
    category: 'special',
    rarity: 'rare',
    emoji: '🦉',
    requirement: { type: 'special', value: 1 },
    isSecret: false,
  },
  {
    id: 'early_bird',
    name: 'Early Bird',
    nameHe: 'ציפור מוקדמת',
    description: 'Complete a workout before 8 AM',
    descriptionHe: 'השלם אימון לפני 8:00',
    category: 'special',
    rarity: 'rare',
    emoji: '🐦',
    requirement: { type: 'special', value: 1 },
    isSecret: false,
  },
  {
    id: 'weekend_warrior',
    name: 'Weekend Warrior',
    nameHe: 'אלוף סופ"ש',
    description: 'Complete 3 workouts in a weekend',
    descriptionHe: 'השלם 3 אימונים בסופ"ש',
    category: 'special',
    rarity: 'epic',
    emoji: '🎉',
    requirement: { type: 'special', value: 3 },
    isSecret: false,
  },

  // Challenge Badges
  {
    id: 'shooting_master',
    name: 'Shooting Master',
    nameHe: 'שדכן הזריקות',
    description: 'Complete 5 shooting workouts in a week',
    descriptionHe: 'השלם 5 אימוני זריקות בשבוע',
    category: 'special',
    rarity: 'epic',
    emoji: '🎯',
    requirement: { type: 'special', value: 5 },
    isSecret: false,
  },
  {
    id: 'team_star',
    name: 'Team Star',
    nameHe: 'כוכב הקבוצה',
    description: 'Reach top 3 in team leaderboard',
    descriptionHe: 'הגע ל-3 הראשונים בליגת הקבוצה',
    category: 'special',
    rarity: 'epic',
    emoji: '⭐',
    requirement: { type: 'special', value: 1 },
    isSecret: false,
  },
  {
    id: 'streak_king',
    name: 'Streak King',
    nameHe: 'מלך הרצף',
    description: 'Complete the 7-day streak challenge',
    descriptionHe: 'השלם את אתגר הרצף של 7 ימים',
    category: 'special',
    rarity: 'legendary',
    emoji: '👑',
    requirement: { type: 'special', value: 7 },
    isSecret: false,
  },
  {
    id: 'challenge_master',
    name: 'Challenge Master',
    nameHe: 'אלוף האתגרים',
    description: 'Complete 10 challenges',
    descriptionHe: 'השלם 10 אתגרים',
    category: 'special',
    rarity: 'legendary',
    emoji: '🏆',
    requirement: { type: 'special', value: 10 },
    isSecret: false,
  },

  // Secret Badge
  {
    id: 'secret_legend',
    name: '???',
    nameHe: '???',
    description: 'Unlock this secret badge',
    descriptionHe: 'פתח את התג הסודי הזה',
    category: 'secret',
    rarity: 'legendary',
    emoji: '🔒',
    requirement: { type: 'special', value: 1 },
    isSecret: true,
  },
];

/**
 * Check if a user has unlocked a specific badge
 */
export async function hasBadge(userId: string, badgeId: string): Promise<boolean> {
  const badgeRef = doc(db, 'users', userId, 'badges', badgeId);
  const badgeSnap = await getDoc(badgeRef);
  return badgeSnap.exists();
}

/**
 * Get all badges unlocked by a user
 */
export async function getUserBadges(userId: string): Promise<Badge[]> {
  const badgesRef = collection(db, 'users', userId, 'badges');
  const badgesSnap = await getDocs(badgesRef);

  const unlockedBadgeIds = badgesSnap.docs.map((doc) => doc.id);

  return BADGES.filter((badge) => unlockedBadgeIds.includes(badge.id));
}

/**
 * Unlock a badge for a user
 */
export async function unlockBadge(
  userId: string,
  badgeId: string
): Promise<{ success: boolean; badge: Badge | null }> {
  const badge = BADGES.find((b) => b.id === badgeId);

  if (!badge) {
    return { success: false, badge: null };
  }

  // Check if already unlocked
  const alreadyUnlocked = await hasBadge(userId, badgeId);
  if (alreadyUnlocked) {
    return { success: false, badge: null };
  }

  // Unlock the badge
  const badgeRef = doc(db, 'users', userId, 'badges', badgeId);
  await setDoc(badgeRef, {
    badgeId: badge.id,
    name: badge.nameHe,
    description: badge.descriptionHe,
    category: badge.category,
    rarity: badge.rarity,
    emoji: badge.emoji,
    unlockedAt: new Date(),
  });

  console.log(`🏆 Badge unlocked: ${badge.nameHe} for user ${userId}`);

  // Send achievement notification
  await sendAchievementNotification(badge.name, badge.emoji);

  return { success: true, badge };
}

/**
 * Check and unlock any earned badges for a user
 */
export async function checkAndUnlockBadges(userId: string): Promise<Badge[]> {
  const stats = await getUserStats(userId);
  if (!stats) return [];

  const newlyUnlockedBadges: Badge[] = [];

  // Check each badge
  for (const badge of BADGES) {
    const alreadyUnlocked = await hasBadge(userId, badge.id);
    if (alreadyUnlocked || badge.isSecret) continue;

    let shouldUnlock = false;

    switch (badge.requirement.type) {
      case 'workout_count':
        shouldUnlock = (stats.totalWorkouts || 0) >= badge.requirement.value;
        break;

      case 'streak_days':
        shouldUnlock = (stats.currentStreak || 0) >= badge.requirement.value;
        break;

      case 'level':
        shouldUnlock = (stats.level || 1) >= badge.requirement.value;
        break;

      case 'category_count':
        // Count workouts in specific category
        const workoutsRef = collection(db, 'users', userId, 'workouts');
        const categoryQuery = query(
          workoutsRef,
          where('category', '==', badge.requirement.category)
        );
        const categorySnap = await getDocs(categoryQuery);
        shouldUnlock = categorySnap.size >= badge.requirement.value;
        break;
    }

    if (shouldUnlock) {
      const result = await unlockBadge(userId, badge.id);
      if (result.success && result.badge) {
        newlyUnlockedBadges.push(result.badge);
      }
    }
  }

  return newlyUnlockedBadges;
}

/**
 * Get badge progress for a user
 */
export async function getBadgeProgress(
  userId: string,
  badgeId: string
): Promise<{ current: number; required: number; percentage: number } | null> {
  const badge = BADGES.find((b) => b.id === badgeId);
  if (!badge) return null;

  const stats = await getUserStats(userId);
  if (!stats) return null;

  let current = 0;

  switch (badge.requirement.type) {
    case 'workout_count':
      current = stats.totalWorkouts || 0;
      break;

    case 'streak_days':
      current = stats.currentStreak || 0;
      break;

    case 'level':
      current = stats.level || 1;
      break;

    case 'category_count':
      const workoutsRef = collection(db, 'users', userId, 'workouts');
      const categoryQuery = query(workoutsRef, where('category', '==', badge.requirement.category));
      const categorySnap = await getDocs(categoryQuery);
      current = categorySnap.size;
      break;

    default:
      return null;
  }

  const required = badge.requirement.value;
  const percentage = Math.min(Math.round((current / required) * 100), 100);

  return { current, required, percentage };
}

/**
 * Get rarity color
 */
export function getRarityColor(rarity: BadgeRarity): string {
  switch (rarity) {
    case 'common':
      return '#9ca3af'; // Gray
    case 'rare':
      return '#3b82f6'; // Blue
    case 'epic':
      return '#a855f7'; // Purple
    case 'legendary':
      return '#eab308'; // Gold
  }
}

/**
 * Get rarity label in Hebrew or English
 */
export function getRarityLabel(rarity: BadgeRarity, language: string = 'he'): string {
  if (language === 'en') {
    switch (rarity) {
      case 'common':
        return 'Common';
      case 'rare':
        return 'Rare';
      case 'epic':
        return 'Epic';
      case 'legendary':
        return 'Legendary';
    }
  }

  switch (rarity) {
    case 'common':
      return 'רגיל';
    case 'rare':
      return 'נדיר';
    case 'epic':
      return 'אפי';
    case 'legendary':
      return 'אגדי';
  }
}
