# Firebase Firestore Database Schema

## Collections Structure

### users/{userId}
Main user document with authentication info
```
{
  email: string
  createdAt: timestamp
  lastLogin: timestamp
  isPremium: boolean
  subscriptionExpiry: timestamp | null
}
```

### users/{userId}/profile/info
User profile and onboarding data
```
{
  name: string
  nickname: string
  age: number (8-16)
  gender: string | null
  level: string  // "beginner" | "intermediate" | "advanced"
  goals: string[] // ["shooting", "dribbling", "defense", "fitness", "all"]
  trainingDays: string[] // ["sunday", "monday", ...]
  preferredTime: string // "08:00"
  avatar: string | null
  isPublic: boolean
  completedOnboarding: boolean
}
```

### users/{userId}/gamification/stats
Gamification data (XP, levels, streaks)
```
{
  xp: number
  level: number
  currentStreak: number
  longestStreak: number
  lastWorkoutDate: string // "2025-10-13"
  totalWorkouts: number
  totalMinutes: number
  streakFreezes: number // available freeze count
  lastStreakFreezeDate: string | null
}
```

### users/{userId}/badges/{badgeId}
Unlocked badges
```
{
  badgeId: string
  name: string
  description: string
  category: string // "milestone" | "streak" | "skill" | "special" | "secret"
  unlockedAt: timestamp
  imageUrl: string
}
```

### users/{userId}/workouts/{workoutId}
Completed workouts history
```
{
  workoutId: string
  workoutTitle: string
  category: string // "dribbling" | "shooting" | "defense" | "fitness" | "technique"
  completedAt: timestamp
  duration: number // actual duration in minutes
  xpEarned: number
  difficulty: string // "beginner" | "intermediate" | "advanced"
  rating: number | null // 1-5 stars
}
```

### users/{userId}/weeklyPlan/{weekKey}
Weekly training plan (weekKey format: "2025-W42")
```
{
  weekKey: string // "2025-W42"
  generatedAt: timestamp
  days: {
    sunday: {
      workoutId: string | null
      completed: boolean
      scheduledTime: string | null
    },
    monday: { ... },
    // ... other days
  }
  targetWorkouts: number
  completedWorkouts: number
}
```

### users/{userId}/friends/{friendId}
Friends list
```
{
  friendId: string
  friendName: string
  friendAvatar: string | null
  addedAt: timestamp
  lastActivity: timestamp
}
```

### users/{userId}/notifications/settings
Notification preferences
```
{
  dailyReminder: boolean
  reminderTime: string // "18:00"
  streakAlerts: boolean
  friendActivity: boolean
  achievementAlerts: boolean
  weeklyDigest: boolean
  quietHoursStart: string // "22:00"
  quietHoursEnd: string // "07:00"
}
```

### workouts/{workoutId}
Global workouts library (admin managed)
```
{
  title: string
  description: string
  category: string // "dribbling" | "shooting" | "defense" | "fitness" | "technique"
  difficulty: string // "beginner" | "intermediate" | "advanced"
  duration: number // minutes
  xpReward: number
  videoUrl: string
  thumbnailUrl: string
  coachName: string
  coachAvatar: string
  equipmentNeeded: string[]
  skillsTaught: string[]
  views: number
  completions: number
  avgRating: number
  isPremium: boolean
  createdAt: timestamp
  tags: string[]
}
```

### leaderboards/global
Global leaderboard (updated daily)
```
{
  weekly: [
    {
      userId: string
      userName: string
      avatar: string
      xp: number
      streak: number
      rank: number
    }
  ],
  monthly: [...],
  allTime: [...]
}
```

### leaderboards/ageGroups/{ageGroup}
Age group specific leaderboards (8-10, 11-13, 14-16)
```
{
  ageGroup: string
  weekly: [...],
  monthly: [...],
  allTime: [...]
}
```

### badges/catalog
Badge definitions (admin managed)
```
{
  badgeId: string
  name: string
  nameHe: string
  description: string
  descriptionHe: string
  category: string
  imageUrl: string
  requirement: {
    type: string // "workout_count" | "streak_days" | "category_count" | "special"
    value: number
    category: string | null
  }
  isSecret: boolean
  rarity: string // "common" | "rare" | "epic" | "legendary"
}
```

## Indexes Required

1. `workouts` collection:
   - category
   - difficulty
   - isPremium
   - avgRating
   - createdAt

2. `users/{userId}/workouts` collection:
   - completedAt (desc)
   - category
   - xpEarned (desc)

## Security Rules Notes

- Users can only read/write their own data under `/users/{userId}`
- Workouts library is read-only for all users
- Badges catalog is read-only for all users
- Leaderboards are read-only for all users
- Admin writes to global collections (workouts, badges, leaderboards)
