import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

const coachMascot = require('../assets/images/coach-mascot.svg');
const playerMascot = require('../assets/images/player-mascot.svg');

const { width } = Dimensions.get('window');

export default function RoleSelectionScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [selectedRole, setSelectedRole] = useState<'player' | 'coach' | null>(null);

  const handleSelectRole = (role: 'player' | 'coach') => {
    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (selectedRole === 'player') {
      // Go to player onboarding
      router.push('/OnboardingScreen');
    } else if (selectedRole === 'coach') {
      // Go to coach verification
      router.push('/CoachVerificationScreen');
    }
  };

  return (
    <View style={styles.background}>
      <View style={styles.container}>
        {/* Title */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('roleSelection.title')}</Text>
          <Text style={styles.subtitle}>{t('roleSelection.subtitle')}</Text>
        </View>

        {/* Role Cards */}
        <View style={styles.rolesContainer}>
          {/* Player Card */}
          <TouchableOpacity
            style={[
              styles.roleCard,
              selectedRole === 'player' && styles.roleCardSelected,
            ]}
            onPress={() => handleSelectRole('player')}
            activeOpacity={0.8}
          >
            <View style={styles.mascotContainer}>
              <Image
                source={playerMascot}
                style={styles.playerMascotImage}
                contentFit="contain"
              />
            </View>
            <Text style={[
              styles.roleTitle,
              selectedRole === 'player' && styles.roleTitleSelected,
            ]}>
              {t('roleSelection.player')}
            </Text>
            <Text style={[
              styles.roleDescription,
              selectedRole === 'player' && styles.roleDescriptionSelected,
            ]}>
              {t('roleSelection.playerDescription')}
            </Text>
            {selectedRole === 'player' && (
              <View style={styles.checkmark}>
                <FontAwesome5 name="check-circle" size={24} color="#10B981" />
              </View>
            )}
          </TouchableOpacity>

          {/* Coach Card */}
          <TouchableOpacity
            style={[
              styles.roleCard,
              selectedRole === 'coach' && styles.roleCardSelected,
            ]}
            onPress={() => handleSelectRole('coach')}
            activeOpacity={0.8}
          >
            <View style={styles.mascotContainer}>
              <Image
                source={coachMascot}
                style={styles.mascotImage}
                contentFit="contain"
              />
            </View>
            <Text style={[
              styles.roleTitle,
              selectedRole === 'coach' && styles.roleTitleSelected,
            ]}>
              {t('roleSelection.coach')}
            </Text>
            <Text style={[
              styles.roleDescription,
              selectedRole === 'coach' && styles.roleDescriptionSelected,
            ]}>
              {t('roleSelection.coachDescription')}
            </Text>
            {selectedRole === 'coach' && (
              <View style={styles.checkmark}>
                <FontAwesome5 name="check-circle" size={24} color="#10B981" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedRole && styles.continueButtonDisabled,
          ]}
          onPress={handleContinue}
          disabled={!selectedRole}
        >
          <Text style={styles.continueButtonText}>
            {t('roleSelection.continue')}
          </Text>
          <FontAwesome5 name="arrow-left" size={18} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <FontAwesome5 name="info-circle" size={16} color="#3B82F6" />
          <Text style={styles.infoText}>
            {t('roleSelection.infoText')}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  rolesContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 30,
  },
  roleCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    minHeight: 240,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'visible',
  },
  roleCardSelected: {
    borderColor: '#F97316',
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#F97316',
  },
  iconCircleSelected: {
    backgroundColor: '#F97316',
  },
  mascotContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    overflow: 'visible',
  },
  mascotImage: {
    width: 190,
    height: 190,
    position: 'absolute',
    top: -5,
  },
  playerMascotImage: {
    width: 190,
    height: 190,
    position: 'absolute',
    top: 8,
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  roleTitleSelected: {
    color: '#F97316',
  },
  roleDescription: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
  roleDescriptionSelected: {
    color: '#1F2937',
  },
  checkmark: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  continueButton: {
    flexDirection: 'row',
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
    marginBottom: 20,
  },
  continueButtonDisabled: {
    opacity: 0.4,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  infoText: {
    fontSize: 13,
    color: '#1F2937',
    flex: 1,
    textAlign: 'right',
  },
});
