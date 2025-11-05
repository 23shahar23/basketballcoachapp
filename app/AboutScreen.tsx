import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Linking, Image } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { APP_VERSION, APP_NAME, SUPPORT_EMAIL, INSTAGRAM_URL, FACEBOOK_URL, TWITTER_URL } from '../utils/constants';
import { useTheme } from '../contexts/ThemeContext';

export default function AboutScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useTheme();

  const openURL = (url: string) => {
    Linking.openURL(url).catch(() => {
      console.error('Failed to open URL:', url);
    });
  };

  const features = [
    { icon: 'dumbbell', title: 'Workout Library', description: '100+ basketball drills and exercises' },
    { icon: 'trophy', title: 'Gamification', description: 'Level up, earn badges, and track progress' },
    { icon: 'chart-line', title: 'Statistics', description: 'Track your game stats and performance' },
    { icon: 'users', title: 'Team Management', description: 'Coach tools for managing teams' },
    { icon: 'calendar-alt', title: 'Schedule', description: 'Manage games, practices, and events' },
    { icon: 'video', title: 'Video Analysis', description: 'Learn from pro basketball videos' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>{t('settings.about')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* App Info Card */}
        <View style={styles.appCard}>
          <View style={styles.appIcon}>
            <FontAwesome5 name="basketball-ball" size={40} color="#FFFFFF" />
          </View>
          <Text style={styles.appName}>{APP_NAME}</Text>
          <Text style={styles.appTagline}>
            Your Ultimate Basketball Training Companion
          </Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>Version {APP_VERSION}</Text>
          </View>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Features</Text>
          <View style={styles.featuresGrid}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureCard}>
                <View style={styles.featureIcon}>
                  <FontAwesome5 name={feature.icon} size={20} color="#F97316" />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Mission */}
        <View style={styles.section}>
          <View style={styles.missionHeader}>
            <FontAwesome5 name="bullseye" size={20} color="#F97316" />
            <Text style={styles.sectionTitle}>Our Mission</Text>
          </View>
          <Text style={styles.missionText}>
            Basketball Coach App is dedicated to helping players of all levels improve their skills,
            track their progress, and achieve their basketball goals. Whether you're a beginner or
            an advanced player, our app provides the tools and motivation you need to succeed.
          </Text>
        </View>

        {/* Connect */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connect With Us</Text>

          <TouchableOpacity
            style={styles.connectItem}
            onPress={() => openURL(`mailto:${SUPPORT_EMAIL}`)}
          >
            <View style={styles.connectLeft}>
              <FontAwesome5 name="envelope" size={20} color="#F97316" />
              <View>
                <Text style={styles.connectTitle}>Email Support</Text>
                <Text style={styles.connectDescription}>{SUPPORT_EMAIL}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.connectItem}
            onPress={() => openURL(INSTAGRAM_URL)}
          >
            <View style={styles.connectLeft}>
              <FontAwesome5 name="instagram" size={20} color="#E4405F" />
              <View>
                <Text style={styles.connectTitle}>Instagram</Text>
                <Text style={styles.connectDescription}>Follow us for tips and updates</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.connectItem}
            onPress={() => openURL(FACEBOOK_URL)}
          >
            <View style={styles.connectLeft}>
              <FontAwesome5 name="facebook" size={20} color="#1877F2" />
              <View>
                <Text style={styles.connectTitle}>Facebook</Text>
                <Text style={styles.connectDescription}>Join our community</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.connectItem}
            onPress={() => openURL(TWITTER_URL)}
          >
            <View style={styles.connectLeft}>
              <FontAwesome5 name="twitter" size={20} color="#1DA1F2" />
              <View>
                <Text style={styles.connectTitle}>Twitter</Text>
                <Text style={styles.connectDescription}>Latest news and announcements</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal</Text>

          <TouchableOpacity
            style={styles.legalItem}
            onPress={() => router.push('/ProfileScreen')}
          >
            <Text style={styles.legalText}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.legalItem}>
            <Text style={styles.legalText}>Terms of Service</Text>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.legalItem}>
            <Text style={styles.legalText}>Licenses</Text>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Credits */}
        <View style={styles.section}>
          <View style={styles.creditsHeader}>
            <FontAwesome5 name="heart" size={18} color="#EF4444" />
            <Text style={styles.sectionTitle}>Made With Love</Text>
          </View>
          <Text style={styles.creditsText}>
            Developed with passion for basketball players and coaches worldwide.
          </Text>
          <Text style={styles.creditsText}>
            Special thanks to all our beta testers and the basketball community for their support.
          </Text>
        </View>

        {/* Copyright */}
        <Text style={styles.copyright}>
          © 2024 Basketball Coach App. All rights reserved.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#F97316',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  appCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  appIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  appTagline: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  versionBadge: {
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F97316',
  },
  versionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F97316',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  featureCard: {
    width: '48%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 16,
  },
  missionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  missionText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
  },
  connectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  connectLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  connectTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  connectDescription: {
    fontSize: 13,
    color: '#6B7280',
  },
  legalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  legalText: {
    fontSize: 15,
    color: '#1F2937',
  },
  creditsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  creditsText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 8,
  },
  copyright: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
  },
});
