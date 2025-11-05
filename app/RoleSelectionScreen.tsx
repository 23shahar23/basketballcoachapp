import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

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
    <ImageBackground
      source={require('../assets/images/basketball-hero.jpg')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.overlay} />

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
            <View style={[
              styles.iconCircle,
              selectedRole === 'player' && styles.iconCircleSelected,
            ]}>
              <FontAwesome5
                name="basketball-ball"
                size={40}
                color={selectedRole === 'player' ? '#FFFFFF' : '#F97316'}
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
            <View style={[
              styles.iconCircle,
              selectedRole === 'coach' && styles.iconCircleSelected,
            ]}>
              <FontAwesome5
                name="clipboard-list"
                size={40}
                color={selectedRole === 'coach' ? '#FFFFFF' : '#F97316'}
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
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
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
    color: '#F97316',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: '#fff',
    textShadowOffset: { width: -1, height: -1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  rolesContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 30,
  },
  roleCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
    minHeight: 240,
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
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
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
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderRadius: 12,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  infoText: {
    fontSize: 13,
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'right',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
