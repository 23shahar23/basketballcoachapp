import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';

const ACCENT_COLORS = [
  { name: 'Orange', value: '#F97316', emoji: '🧡' },
  { name: 'Blue', value: '#3B82F6', emoji: '💙' },
  { name: 'Green', value: '#10B981', emoji: '💚' },
  { name: 'Purple', value: '#8B5CF6', emoji: '💜' },
  { name: 'Red', value: '#EF4444', emoji: '❤️' },
  { name: 'Pink', value: '#EC4899', emoji: '💗' },
];

export default function ThemeSettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme, themeMode, accentColor, isDark, setThemeMode, setAccentColor } = useTheme();

  const styles = createStyles(theme, accentColor);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>{t('settings.theme')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Info Banner */}
        <View style={[styles.infoBanner, { backgroundColor: `${theme.primary}15`, borderColor: `${theme.primary}80` }]}>
          <FontAwesome5 name="palette" size={20} color={theme.primary} />
          <Text style={[styles.infoText, { color: theme.text }]}>
            Customize the look and feel of your app with live preview!
          </Text>
        </View>

        {/* Theme Mode */}
        <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Appearance</Text>

          <TouchableOpacity
            style={[
              styles.themeOption,
              { backgroundColor: theme.backgroundSecondary, borderColor: theme.border },
              themeMode === 'light' && { backgroundColor: `${theme.primary}15`, borderColor: theme.primary },
            ]}
            onPress={() => setThemeMode('light')}
          >
            <View style={styles.themeLeft}>
              <FontAwesome5 name="sun" size={24} color={theme.primary} />
              <View style={styles.themeTextContainer}>
                <Text style={[styles.themeTitle, { color: theme.text }]}>Light Mode</Text>
                <Text style={[styles.themeDescription, { color: theme.textSecondary }]}>Bright and clean interface</Text>
              </View>
            </View>
            {themeMode === 'light' && (
              <FontAwesome5 name="check-circle" size={24} color={theme.primary} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.themeOption,
              { backgroundColor: theme.backgroundSecondary, borderColor: theme.border },
              themeMode === 'dark' && { backgroundColor: `${theme.primary}15`, borderColor: theme.primary },
            ]}
            onPress={() => setThemeMode('dark')}
          >
            <View style={styles.themeLeft}>
              <FontAwesome5 name="moon" size={24} color={theme.textSecondary} />
              <View style={styles.themeTextContainer}>
                <Text style={[styles.themeTitle, { color: theme.text }]}>Dark Mode</Text>
                <Text style={[styles.themeDescription, { color: theme.textSecondary }]}>Easy on the eyes</Text>
              </View>
            </View>
            {themeMode === 'dark' && (
              <FontAwesome5 name="check-circle" size={24} color={theme.primary} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.themeOption,
              { backgroundColor: theme.backgroundSecondary, borderColor: theme.border },
              themeMode === 'auto' && { backgroundColor: `${theme.primary}15`, borderColor: theme.primary },
            ]}
            onPress={() => setThemeMode('auto')}
          >
            <View style={styles.themeLeft}>
              <FontAwesome5 name="adjust" size={24} color={theme.textSecondary} />
              <View style={styles.themeTextContainer}>
                <Text style={[styles.themeTitle, { color: theme.text }]}>Auto</Text>
                <Text style={[styles.themeDescription, { color: theme.textSecondary }]}>Match system settings</Text>
              </View>
            </View>
            {themeMode === 'auto' && (
              <FontAwesome5 name="check-circle" size={24} color={theme.primary} />
            )}
          </TouchableOpacity>
        </View>

        {/* Accent Colors */}
        <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Accent Color</Text>
          <Text style={[styles.sectionDescription, { color: theme.textSecondary }]}>
            Choose your favorite color theme
          </Text>

          <View style={styles.colorsGrid}>
            {ACCENT_COLORS.map((color) => (
              <TouchableOpacity
                key={color.value}
                style={[
                  styles.colorOption,
                  { backgroundColor: color.value },
                  accentColor === color.value && { borderWidth: 4, borderColor: theme.text },
                ]}
                onPress={() => setAccentColor(color.value)}
              >
                <Text style={styles.colorEmoji}>{color.emoji}</Text>
                {accentColor === color.value && (
                  <View style={styles.colorCheckmark}>
                    <FontAwesome5 name="check" size={16} color="#FFFFFF" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.colorNames}>
            {ACCENT_COLORS.map((color) => (
              <Text
                key={color.value}
                style={[
                  styles.colorName,
                  { color: theme.textSecondary },
                  accentColor === color.value && { fontWeight: 'bold', color: theme.text },
                ]}
              >
                {color.name}
              </Text>
            ))}
          </View>
        </View>

        {/* Preview Card */}
        <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Live Preview</Text>
          <View style={[styles.previewCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.primary }]}>
            <View style={[styles.previewIcon, { backgroundColor: theme.primary }]}>
              <FontAwesome5 name="basketball-ball" size={24} color="#FFFFFF" />
            </View>
            <Text style={[styles.previewTitle, { color: theme.text }]}>Sample Card</Text>
            <Text style={[styles.previewText, { color: theme.textSecondary }]}>
              This is how your selected theme looks throughout the app
            </Text>
            <TouchableOpacity style={[styles.previewButton, { backgroundColor: theme.primary }]}>
              <Text style={styles.previewButtonText}>Action Button</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: any, accentColor: string) => StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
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
  infoBanner: {
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
    borderWidth: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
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
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 13,
    marginBottom: 16,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
  },
  themeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  themeTextContainer: {
    flex: 1,
  },
  themeTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  themeDescription: {
    fontSize: 13,
  },
  colorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  colorOption: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  colorEmoji: {
    fontSize: 24,
  },
  colorCheckmark: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorNames: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorName: {
    fontSize: 12,
    width: 60,
    textAlign: 'center',
  },
  previewCard: {
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 3,
  },
  previewIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  previewText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  previewButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  previewButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
