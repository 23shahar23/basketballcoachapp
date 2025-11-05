import { doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../config/firebase';

// XP required for each level (starts from 0 each level, multiplier 1.3)
// Level 1 requires 300 XP, Level 2 requires 390 XP (300 * 1.3), etc.
const XP_PER_LEVEL = (() => {
  const levels = [300]; // Level 1 starts at 300 XP
  for (let i = 1; i < 50; i++) {
    levels.push(Math.round(levels[i - 1] * 1.3));
  }
  return levels;
})();

/**
 * Get the XP required for a specific level (starting from 0)
 */
export const getXPForLevel = (level: number): number => {
  if (level < 1 || level > 50) return 0;
  return XP_PER_LEVEL[level - 1];
};

/**
 * Calculate what level a user should be at based on their level and current level XP
 * This now expects the level to be tracked separately in the database
 */
export const calculateLevel = (totalXP: number): { level: number; currentLevelXP: number } => {
  let level = 1;
  let remainingXP = totalXP;

  // Go through each level and subtract the XP required
  for (let i = 0; i < XP_PER_LEVEL.length && remainingXP >= XP_PER_LEVEL[i]; i++) {
    remainingXP -= XP_PER_LEVEL[i];
    level++;
  }

  // Cap at level 50
  if (level > 50) {
    level = 50;
    remainingXP = 0;
  }

  return { level, currentLevelXP: remainingXP };
};

/**
 * Get XP needed for next level (from current progress in level)
 */
export const getXPForNextLevel = (level: number, currentLevelXP: number): number => {
  if (level >= 50) return 0; // Max level
  const xpNeeded = XP_PER_LEVEL[level - 1];
  return Math.max(0, xpNeeded - currentLevelXP);
};

/**
 * Get progress percentage to next level (0-100)
 */
export const getLevelProgress = (level: number, currentLevelXP: number): number => {
  if (level >= 50) return 100; // Max level

  const xpNeededForLevel = XP_PER_LEVEL[level - 1];
  if (xpNeededForLevel === 0) return 100;

  return Math.round((currentLevelXP / xpNeededForLevel) * 100);
};

/**
 * Calculate XP reward for completing a workout
 */
export const calculateWorkoutXP = (
  duration: number, // in minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced'
): number => {
  let baseXP = 30;

  // Duration bonus
  if (duration >= 30) baseXP = 100;
  else if (duration >= 20) baseXP = 60;
  else if (duration >= 15) baseXP = 50;
  else if (duration >= 10) baseXP = 40;

  // Difficulty multiplier
  const difficultyMultiplier = {
    beginner: 1.0,
    intermediate: 1.2,
    advanced: 1.5,
  };

  return Math.round(baseXP * difficultyMultiplier[difficulty]);
};

/**
 * Initialize gamification stats for a new user
 */
export const initializeUserStats = async (userId: string): Promise<void> => {
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  const statsSnap = await getDoc(statsRef);

  if (!statsSnap.exists()) {
    await setDoc(statsRef, {
      xp: 0,
      level: 1,
      currentLevelXP: 0, // XP progress in current level
      totalWorkouts: 0,
      totalMinutes: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastWorkoutDate: null,
      streakFreezes: 0,
      lastStreakFreezeDate: null,
      weeklyXP: 0,
      todayVideos: 0,
      lastVideoDate: null,
      createdAt: new Date(),
    });
    console.log(`✅ Initialized gamification stats for user ${userId}`);
  } else {
    // Auto-migrate existing users to new XP system
    const data = statsSnap.data();
    if (data.currentLevelXP === undefined) {
      console.log(`🔄 Migrating user ${userId} to new XP system...`);
      await updateDoc(statsRef, {
        level: 1, // Reset to level 1 for new system
        currentLevelXP: 0, // Start fresh
        lastVideoDate: null, // Add missing field
      });
      console.log(`✅ Migrated user ${userId} to new XP system`);
    }
  }
};

/**
 * Award XP to a user and handle level ups
 */
export const awardXP = async (
  userId: string,
  xp: number,
  source: string // e.g., "workout_completion", "streak_milestone"
): Promise<{ leveledUp: boolean; newLevel: number; totalXP: number; currentLevelXP: number }> => {
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  const statsSnap = await getDoc(statsRef);

  // Initialize stats if they don't exist
  if (!statsSnap.exists()) {
    await initializeUserStats(userId);
    // Fetch again after initialization
    const newStatsSnap = await getDoc(statsRef);
    if (!newStatsSnap.exists()) {
      throw new Error('Failed to initialize user stats');
    }
  }

  const currentData = (await getDoc(statsRef)).data()!;
  const oldTotalXP = currentData.xp || 0;
  const oldLevel = currentData.level || 1;
  const oldCurrentLevelXP = currentData.currentLevelXP || 0;

  // Add XP to current level XP
  let newCurrentLevelXP = oldCurrentLevelXP + xp;
  let newLevel = oldLevel;
  let leveledUp = false;

  // Check if leveled up (can level up multiple times)
  while (newLevel < 50 && newCurrentLevelXP >= XP_PER_LEVEL[newLevel - 1]) {
    newCurrentLevelXP -= XP_PER_LEVEL[newLevel - 1];
    newLevel++;
    leveledUp = true;
  }

  // Cap at level 50
  if (newLevel >= 50) {
    newLevel = 50;
    newCurrentLevelXP = 0;
  }

  const newTotalXP = oldTotalXP + xp;

  // Update XP, level, and current level XP
  await updateDoc(statsRef, {
    xp: newTotalXP,
    level: newLevel,
    currentLevelXP: newCurrentLevelXP,
  });

  console.log(
    `✅ Awarded ${xp} XP to user ${userId} (${source}). Total: ${newTotalXP} XP, Level: ${newLevel}, Current Level XP: ${newCurrentLevelXP}/${XP_PER_LEVEL[newLevel - 1]}`
  );

  return {
    leveledUp,
    newLevel,
    totalXP: newTotalXP,
    currentLevelXP: newCurrentLevelXP,
  };
};

/**
 * Get user's current gamification stats
 */
export const getUserStats = async (userId: string) => {
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  const statsSnap = await getDoc(statsRef);

  if (!statsSnap.exists()) {
    return null;
  }

  return statsSnap.data();
};

/**
 * Complete a workout and award XP
 */
export const completeWorkout = async (
  userId: string,
  workoutId: string,
  workoutData: {
    title: string;
    category: string;
    duration: number;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
  }
): Promise<{
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  totalXP: number;
}> => {
  // Calculate XP reward
  const xpEarned = calculateWorkoutXP(workoutData.duration, workoutData.difficulty);

  // Award XP
  const result = await awardXP(userId, xpEarned, 'workout_completion');

  // Save workout completion record
  const workoutRef = doc(db, 'users', userId, 'workouts', `${Date.now()}_${workoutId}`);
  await setDoc(workoutRef, {
    workoutId,
    workoutTitle: workoutData.title,
    category: workoutData.category,
    completedAt: new Date(),
    duration: workoutData.duration,
    xpEarned,
    difficulty: workoutData.difficulty,
  });

  // Update total workout count
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  await updateDoc(statsRef, {
    totalWorkouts: increment(1),
    totalMinutes: increment(workoutData.duration),
    lastWorkoutDate: new Date().toISOString().split('T')[0], // YYYY-MM-DD
  });

  return {
    xpEarned,
    ...result,
  };
};

/**
 * Track a video view (for daily challenges)
 */
export const trackVideoView = async (userId: string): Promise<void> => {
  const statsRef = doc(db, 'users', userId, 'gamification', 'stats');
  const statsSnap = await getDoc(statsRef);

  if (!statsSnap.exists()) {
    await initializeUserStats(userId);
  }

  const currentData = statsSnap.exists() ? statsSnap.data() : {};
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const lastVideoDate = currentData.lastVideoDate || null;

  // Reset count if it's a new day
  const todayVideos = lastVideoDate === today ? (currentData.todayVideos || 0) + 1 : 1;

  await updateDoc(statsRef, {
    todayVideos,
    lastVideoDate: today,
  });

  console.log(`📹 Video view tracked for user ${userId}. Today's videos: ${todayVideos}`);
};

/**
 * Get perks unlocked at each level
 */
export const getLevelPerks = (level: number): string[] => {
  const perks: string[] = [];

  if (level >= 5) perks.push('🏅 Badge מיוחד פתוח');
  if (level >= 10) perks.push('🟡 גישה לאימונים בינוניים');
  if (level >= 15) perks.push('🔴 גישה לאימונים מתקדמים');
  if (level >= 20) perks.push('⭐ אתגרי Premium');
  if (level >= 25) perks.push('🎖️ תג VIP');
  if (level >= 30) perks.push('👑 אייקון מיוחד בפרופיל');
  if (level >= 40) perks.push('💎 גישה לתכני בלעדי');
  if (level >= 50) perks.push('🏆 אלוף האפליקציה!');

  return perks;
};

/**
 * Check if user can access content based on level
 */
export const canAccessContent = (
  userLevel: number,
  difficulty: 'beginner' | 'intermediate' | 'advanced'
): boolean => {
  if (difficulty === 'beginner') return true;
  if (difficulty === 'intermediate') return userLevel >= 10;
  if (difficulty === 'advanced') return userLevel >= 15;
  return false;
};
