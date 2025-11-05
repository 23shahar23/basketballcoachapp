import { Stack } from 'expo-router';
import { useEffect } from 'react';
import '../config/i18n'; // Initialize i18n
import { ThemeProvider } from '../contexts/ThemeContext';
import { setupNotificationListeners, requestNotificationPermissions } from '../utils/notifications';

export default function RootLayout() {
  useEffect(() => {
    // Request notification permissions on app start
    requestNotificationPermissions();

    // Set up notification listeners
    const cleanup = setupNotificationListeners();

    return cleanup;
  }, []);

  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="GetStartedScreen" />
        <Stack.Screen name="WelcomeScreen" />
        <Stack.Screen name="LoginScreen" />
        <Stack.Screen name="EmailVerificationScreen" />
        <Stack.Screen name="RoleSelectionScreen" />
        <Stack.Screen name="CoachVerificationScreen" />
        <Stack.Screen name="CoachOnboardingScreen" />
        <Stack.Screen name="OnboardingScreen" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="WeeklyBoardScreen" />
        <Stack.Screen name="ProfileSetupScreen" />
        <Stack.Screen name="GamesScreen" />
        <Stack.Screen name="AddGameScreen" />
        <Stack.Screen name="GameDetailsScreen" />
        <Stack.Screen name="WorkoutDetailScreen" />
        <Stack.Screen name="WorkoutPlayerScreen" />
        <Stack.Screen name="WorkoutCompletionScreen" />
        <Stack.Screen name="StatisticsScreen" />
        <Stack.Screen name="ProfileScreen" />
        <Stack.Screen name="QuickWorkoutScreen" />
        <Stack.Screen name="ChallengesScreen" />
        <Stack.Screen name="NotificationsSettingsScreen" />
        <Stack.Screen name="NotificationTestScreen" />
        <Stack.Screen name="ThemeSettingsScreen" />
        <Stack.Screen name="PrivacySettingsScreen" />
        <Stack.Screen name="AboutScreen" />
      </Stack>
    </ThemeProvider>
  );
}