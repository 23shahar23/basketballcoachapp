import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface NotificationSettings {
  workoutReminders: boolean;
  gameNotifications: boolean;
  teamUpdates: boolean;
  challengeAlerts: boolean;
  achievementUnlocked: boolean;
  weeklyReport: boolean;
}

// Request notification permissions
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Notification permissions not granted');
      return false;
    }

    // Set up notification channel for Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#F97316',
      });
    }

    return true;
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
}

// Get user notification settings
export async function getNotificationSettings(): Promise<NotificationSettings> {
  try {
    const saved = await AsyncStorage.getItem('notificationSettings');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('Error loading notification settings:', error);
  }

  // Default settings
  return {
    workoutReminders: true,
    gameNotifications: true,
    teamUpdates: true,
    challengeAlerts: true,
    achievementUnlocked: true,
    weeklyReport: false,
  };
}

// Schedule a workout reminder
export async function scheduleWorkoutReminder(
  workoutTitle: string,
  scheduledTime: Date
): Promise<string | null> {
  try {
    const settings = await getNotificationSettings();
    if (!settings.workoutReminders) {
      return null;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🏀 Workout Reminder',
        body: `Time for your workout: ${workoutTitle}`,
        data: { type: 'workout', workoutTitle },
        sound: true,
      },
      trigger: {
        date: scheduledTime,
      },
    });

    return notificationId;
  } catch (error) {
    console.error('Error scheduling workout reminder:', error);
    return null;
  }
}

// Schedule daily workout reminder
export async function scheduleDailyWorkoutReminder(hour: number = 18, minute: number = 0): Promise<string | null> {
  try {
    const settings = await getNotificationSettings();
    if (!settings.workoutReminders) {
      return null;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🏀 Daily Training Reminder',
        body: "Don't forget your daily basketball workout!",
        data: { type: 'daily-workout' },
        sound: true,
      },
      trigger: {
        hour,
        minute,
        repeats: true,
      },
    });

    return notificationId;
  } catch (error) {
    console.error('Error scheduling daily reminder:', error);
    return null;
  }
}

// Send game notification
export async function sendGameNotification(
  gameTitle: string,
  gameTime: Date,
  opponent: string
): Promise<string | null> {
  try {
    const settings = await getNotificationSettings();
    if (!settings.gameNotifications) {
      return null;
    }

    // Send notification 1 hour before game
    const reminderTime = new Date(gameTime.getTime() - 60 * 60 * 1000);

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🏀 Game Alert',
        body: `Game starting in 1 hour vs ${opponent}`,
        data: { type: 'game', gameTitle, opponent },
        sound: true,
      },
      trigger: {
        date: reminderTime,
      },
    });

    return notificationId;
  } catch (error) {
    console.error('Error sending game notification:', error);
    return null;
  }
}

// Send achievement unlocked notification
export async function sendAchievementNotification(
  badgeName: string,
  badgeEmoji: string
): Promise<void> {
  try {
    const settings = await getNotificationSettings();
    if (!settings.achievementUnlocked) {
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🏆 Achievement Unlocked!',
        body: `${badgeEmoji} You earned: ${badgeName}`,
        data: { type: 'achievement', badgeName },
        sound: true,
      },
      trigger: null, // Send immediately
    });
  } catch (error) {
    console.error('Error sending achievement notification:', error);
  }
}

// Send challenge notification
export async function sendChallengeNotification(
  challengeTitle: string,
  message: string
): Promise<void> {
  try {
    const settings = await getNotificationSettings();
    if (!settings.challengeAlerts) {
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `🏅 ${challengeTitle}`,
        body: message,
        data: { type: 'challenge', challengeTitle },
        sound: true,
      },
      trigger: null,
    });
  } catch (error) {
    console.error('Error sending challenge notification:', error);
  }
}

// Send team update notification
export async function sendTeamUpdateNotification(
  title: string,
  message: string
): Promise<void> {
  try {
    const settings = await getNotificationSettings();
    if (!settings.teamUpdates) {
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `👥 ${title}`,
        body: message,
        data: { type: 'team-update' },
        sound: true,
      },
      trigger: null,
    });
  } catch (error) {
    console.error('Error sending team update:', error);
  }
}

// Send weekly report
export async function scheduleWeeklyReport(): Promise<string | null> {
  try {
    const settings = await getNotificationSettings();
    if (!settings.weeklyReport) {
      return null;
    }

    // Send every Sunday at 8 PM
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: '📊 Weekly Progress Report',
        body: 'Check out your basketball stats from this week!',
        data: { type: 'weekly-report' },
        sound: true,
      },
      trigger: {
        weekday: 1, // Sunday
        hour: 20,
        minute: 0,
        repeats: true,
      },
    });

    return notificationId;
  } catch (error) {
    console.error('Error scheduling weekly report:', error);
    return null;
  }
}

// Cancel all scheduled notifications
export async function cancelAllNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('All notifications cancelled');
  } catch (error) {
    console.error('Error cancelling notifications:', error);
  }
}

// Cancel specific notification
export async function cancelNotification(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error('Error cancelling notification:', error);
  }
}

// Get all scheduled notifications
export async function getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Error getting scheduled notifications:', error);
    return [];
  }
}

// Set up notification listeners
export function setupNotificationListeners() {
  // Handle notification received while app is in foreground
  const foregroundSubscription = Notifications.addNotificationReceivedListener(notification => {
    console.log('Notification received in foreground:', notification);
  });

  // Handle notification response (when user taps notification)
  const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
    console.log('Notification tapped:', response);
    const data = response.notification.request.content.data;

    // Handle navigation based on notification type
    switch (data.type) {
      case 'workout':
        // Navigate to workout screen
        break;
      case 'game':
        // Navigate to game screen
        break;
      case 'achievement':
        // Navigate to profile/badges
        break;
      case 'challenge':
        // Navigate to challenges
        break;
    }
  });

  return () => {
    foregroundSubscription.remove();
    responseSubscription.remove();
  };
}
