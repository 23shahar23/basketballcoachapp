import { useRouter } from 'expo-router';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SwishyMascot from '../assets/mascots/SwishyMascot';
import SwishLabMascot from '../assets/mascots/SwishLabMascot';

/**
 * Quick test screen to preview mascots
 * Navigate to this screen to see both mascots
 */
export default function TestMascotsScreen() {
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

      <ScrollView contentContainerStyle={styles.content}>
        {/* Swishy */}
        <View style={styles.mascotSection}>
          <Text style={styles.title}>🏀 Swishy (Playful)</Text>
          <View style={styles.mascotContainer}>
            <SwishyMascot size={200} />
          </View>
          <Text style={styles.description}>
            The energetic, fun mascot for celebrations and motivation!
          </Text>
        </View>

        {/* SwishLab */}
        <View style={styles.mascotSection}>
          <Text style={styles.title}>🔬 SwishLab (Nerd Scientist)</Text>
          <View style={styles.mascotContainer}>
            <SwishLabMascot size={200} />
          </View>
          <Text style={styles.description}>
            The basketball scientist with test tube and basketball!
            Complete with nerdy glasses, bow tie, and lab coat.
          </Text>
        </View>

        {/* Size Examples */}
        <View style={styles.mascotSection}>
          <Text style={styles.title}>Different Sizes</Text>
          <View style={styles.sizesRow}>
            <View style={styles.sizeExample}>
              <SwishyMascot size={80} />
              <Text style={styles.sizeLabel}>Small (80px)</Text>
            </View>
            <View style={styles.sizeExample}>
              <SwishyMascot size={120} />
              <Text style={styles.sizeLabel}>Medium (120px)</Text>
            </View>
            <View style={styles.sizeExample}>
              <SwishLabMascot size={80} />
              <Text style={styles.sizeLabel}>Small (80px)</Text>
            </View>
          </View>
        </View>

        {/* Usage Instructions */}
        <View style={styles.codeSection}>
          <Text style={styles.codeTitle}>💡 How to Use:</Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
{`import SwishyMascot from '@/assets/mascots/SwishyMascot';
import SwishLabMascot from '@/assets/mascots/SwishLabMascot';

// In your component:
<SwishyMascot size={150} />
<SwishLabMascot size={200} />`}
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
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  mascotSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
  },
  mascotContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  sizesRow: {
    flexDirection: 'row',
    gap: 20,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  sizeExample: {
    alignItems: 'center',
    gap: 8,
  },
  sizeLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  codeSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  codeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  codeBlock: {
    backgroundColor: '#1F2937',
    borderRadius: 8,
    padding: 16,
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: '#10B981',
    lineHeight: 20,
  },
});
