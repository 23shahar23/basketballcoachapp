import { useRouter } from 'expo-router';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SwishyMascot from '../assets/mascots/SwishyMascot';
import SwishLabMascot from '../assets/mascots/SwishLabMascot';

/**
 * Demo screen to preview the mascots
 * Navigate to /MascotDemoScreen to see them
 */
export default function MascotDemoScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mascot Preview</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Swishy Mascot */}
        <View style={styles.mascotSection}>
          <View style={styles.mascotCard}>
            <SwishyMascot size={180} />
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.mascotName}>Swishy 🏀</Text>
            <Text style={styles.mascotRole}>The Playful Motivator</Text>
            <Text style={styles.mascotDescription}>
              Swishy is your energetic training buddy! Always cheerful and ready to celebrate
              your progress. Perfect for encouraging players and keeping the vibe fun.
            </Text>
            <View style={styles.personalityTags}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>Energetic</Text>
              </View>
              <View style={styles.tag}>
                <Text style={styles.tagText}>Friendly</Text>
              </View>
              <View style={styles.tag}>
                <Text style={styles.tagText}>Motivating</Text>
              </View>
            </View>
          </View>
        </View>

        {/* SwishLab Mascot */}
        <View style={styles.mascotSection}>
          <View style={styles.mascotCard}>
            <SwishLabMascot size={180} />
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.mascotName}>SwishLab 🔬🏀</Text>
            <Text style={styles.mascotRole}>The Basketball Nerd Scientist</Text>
            <Text style={styles.mascotDescription}>
              SwishLab is your enthusiastic basketball scientist! With nerdy glasses, lab coat,
              bow tie, and pocket protector, he holds a test tube of basketball science in one hand
              and a basketball in the other. He's passionate about the science of the game!
            </Text>
            <View style={styles.personalityTags}>
              <View style={[styles.tag, styles.tagScience]}>
                <Text style={styles.tagText}>Science Nerd</Text>
              </View>
              <View style={[styles.tag, styles.tagScience]}>
                <Text style={styles.tagText}>Enthusiastic</Text>
              </View>
              <View style={[styles.tag, styles.tagScience]}>
                <Text style={styles.tagText}>Analytical</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Usage Examples */}
        <View style={styles.usageSection}>
          <Text style={styles.sectionTitle}>💡 Where to Use Them</Text>

          <View style={styles.usageCard}>
            <Text style={styles.usageTitle}>🎉 Swishy for:</Text>
            <Text style={styles.usageItem}>• Workout completion celebrations</Text>
            <Text style={styles.usageItem}>• Level up notifications</Text>
            <Text style={styles.usageItem}>• Streak milestones</Text>
            <Text style={styles.usageItem}>• Encouraging messages</Text>
            <Text style={styles.usageItem}>• Fun loading screens</Text>
          </View>

          <View style={styles.usageCard}>
            <Text style={styles.usageTitle}>📊 SwishLab for:</Text>
            <Text style={styles.usageItem}>• Statistics screens</Text>
            <Text style={styles.usageItem}>• Progress reports</Text>
            <Text style={styles.usageItem}>• Training tips & tutorials</Text>
            <Text style={styles.usageItem}>• Skill breakdowns</Text>
            <Text style={styles.usageItem}>• Coach messages</Text>
          </View>
        </View>

        {/* Integration Example */}
        <View style={styles.codeSection}>
          <Text style={styles.sectionTitle}>🔧 How to Use</Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
{`import SwishyMascot from '@/assets/mascots/SwishyMascot';
import SwishLabMascot from '@/assets/mascots/SwishLabMascot';

// In your component:
<SwishyMascot size={150} />
<SwishLabMascot size={150} variant="thinking" />`}
            </Text>
          </View>
        </View>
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
  mascotSection: {
    marginBottom: 32,
  },
  mascotCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    minHeight: 220,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mascotName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  mascotRole: {
    fontSize: 16,
    color: '#F97316',
    fontWeight: '600',
    marginBottom: 12,
  },
  mascotDescription: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 16,
  },
  personalityTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F97316',
  },
  tagScience: {
    backgroundColor: '#F0F9FF',
    borderColor: '#3B82F6',
  },
  tagText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  usageSection: {
    marginTop: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  usageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  usageTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  usageItem: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 24,
  },
  codeSection: {
    marginTop: 8,
  },
  codeBlock: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: '#10B981',
    lineHeight: 20,
  },
});
