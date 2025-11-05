import { useRouter } from 'expo-router';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, query, collection, where, getDocs, writeBatch } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  Alert,
  Clipboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { signOut, deleteUser } from 'firebase/auth';
import { auth, db } from '../config/firebase';

export default function TeamManagementScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // Coach profile fields
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [experience, setExperience] = useState('');
  // Team fields
  const [teamName, setTeamName] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [season, setSeason] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [teamId, setTeamId] = useState('');

  useEffect(() => {
    loadTeamData();
  }, []);

  const loadTeamData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert(t('common.error'), 'Not logged in');
        router.back();
        return;
      }

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        // Load coach profile
        setName(userData.name || '');
        setAge(userData.age?.toString() || '');
        setPhone(userData.phone || '');
        setExperience(userData.experience || '');
        // Load team data
        setTeamName(userData.teamName || '');
        setAgeGroup(userData.ageGroup || '');
        setSeason(userData.season || '');
        setTeamId(userData.teamId || '');
        setInviteCode(userData.inviteCode || '');
      }
    } catch (error) {
      console.error('Error loading team data:', error);
      Alert.alert(t('common.error'), 'Failed to load team data');
    } finally {
      setLoading(false);
    }
  };

  const generateInviteCode = () => {
    // Generate a 6-character alphanumeric code
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing characters
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleGenerateInviteCode = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const newCode = generateInviteCode();
      setInviteCode(newCode);

      // Save to Firestore
      await updateDoc(doc(db, 'users', user.uid), {
        inviteCode: newCode,
        inviteCodeGeneratedAt: new Date().toISOString(),
      });

      // Also save to a separate inviteCodes collection for easy lookup
      await setDoc(doc(db, 'inviteCodes', newCode), {
        coachId: user.uid,
        teamName: teamName,
        createdAt: new Date().toISOString(),
        used: false,
      });

      Alert.alert(
        t('teamManagement.codeGenerated'),
        t('teamManagement.codeGeneratedDesc')
      );
    } catch (error) {
      console.error('Error generating invite code:', error);
      Alert.alert(t('common.error'), 'Failed to generate invite code');
    }
  };

  const handleCopyInviteCode = () => {
    if (inviteCode) {
      Clipboard.setString(inviteCode);
      Alert.alert(t('common.success'), t('teamManagement.codeCopied'));
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      t('teamManagement.logoutTitle'),
      t('teamManagement.logoutMessage'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('teamManagement.logout'),
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              console.log('✅ Coach logged out successfully');
              router.replace('/WelcomeScreen');
            } catch (error) {
              console.error('Error logging out:', error);
              Alert.alert(t('common.error'), 'Failed to log out');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = async () => {
    Alert.alert(
      t('teamManagement.deleteAccountTitle'),
      t('teamManagement.deleteAccountMessage'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            // Second confirmation
            Alert.alert(
              t('teamManagement.confirmDeleteTitle'),
              t('teamManagement.confirmDeleteMessage'),
              [
                {
                  text: t('common.cancel'),
                  style: 'cancel',
                },
                {
                  text: t('teamManagement.deleteForever'),
                  style: 'destructive',
                  onPress: performDeleteAccount,
                },
              ]
            );
          },
        },
      ]
    );
  };

  const performDeleteAccount = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const batch = writeBatch(db);

      // 1. Delete invite codes created by this coach
      if (inviteCode) {
        batch.delete(doc(db, 'inviteCodes', inviteCode));
      }

      // 2. Remove teamId from all players in this team
      const finalTeamId = teamId || user.uid;
      const playersQuery = query(
        collection(db, 'users'),
        where('role', '==', 'player'),
        where('teamId', '==', finalTeamId)
      );

      const playersSnapshot = await getDocs(playersQuery);
      playersSnapshot.forEach((playerDoc) => {
        batch.update(playerDoc.ref, {
          teamId: null,
          coachId: null,
          updatedAt: new Date().toISOString(),
        });
      });

      // 3. Delete coach's user document
      batch.delete(doc(db, 'users', user.uid));

      // Commit all firestore changes
      await batch.commit();

      // 4. Delete the authentication account
      await deleteUser(user);

      console.log('✅ Coach account deleted successfully');
      Alert.alert(
        t('common.success'),
        t('teamManagement.accountDeleted'),
        [
          {
            text: t('common.ok'),
            onPress: () => router.replace('/WelcomeScreen'),
          },
        ]
      );
    } catch (error: any) {
      console.error('Error deleting account:', error);
      if (error.code === 'auth/requires-recent-login') {
        Alert.alert(
          t('common.error'),
          t('teamManagement.requiresRecentLogin')
        );
      } else {
        Alert.alert(t('common.error'), 'Failed to delete account');
      }
    }
  };

  const handleSave = async () => {
    // Validate required fields
    if (!name.trim()) {
      Alert.alert(t('common.error'), t('coachOnboarding.enterName'));
      return;
    }
    if (!age.trim() || isNaN(Number(age)) || Number(age) < 18 || Number(age) > 100) {
      Alert.alert(t('common.error'), t('coachOnboarding.enterValidAge'));
      return;
    }
    if (!phone.trim()) {
      Alert.alert(t('common.error'), t('coachOnboarding.enterPhone'));
      return;
    }
    if (!experience) {
      Alert.alert(t('common.error'), t('coachOnboarding.selectExperience'));
      return;
    }
    if (!teamName.trim()) {
      Alert.alert(t('common.error'), t('teamManagement.enterTeamName'));
      return;
    }

    setSaving(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert(t('common.error'), 'Not logged in');
        return;
      }

      // Generate team ID if it doesn't exist
      const finalTeamId = teamId || user.uid;

      await updateDoc(doc(db, 'users', user.uid), {
        // Coach profile
        name: name.trim(),
        age: Number(age),
        phone: phone.trim(),
        experience: experience,
        // Team data
        teamName: teamName.trim(),
        ageGroup: ageGroup.trim(),
        season: season.trim(),
        teamId: finalTeamId,
        updatedAt: new Date().toISOString(),
      });

      // Update invite code if it exists
      if (inviteCode) {
        await updateDoc(doc(db, 'inviteCodes', inviteCode), {
          teamName: teamName.trim(),
        });
      }

      Alert.alert(t('common.success'), t('teamManagement.teamUpdated'));
      router.back();
    } catch (error) {
      console.error('Error saving team data:', error);
      Alert.alert(t('common.error'), 'Failed to save team data');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <FontAwesome5 name="spinner" size={40} color="#F97316" />
          <Text style={styles.loadingText}>{t('common.loading')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <FontAwesome5 name="arrow-right" size={20} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('teamManagement.title')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Coach Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('teamManagement.coachProfile')}</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('coachOnboarding.yourName')}</Text>
            <View style={styles.inputContainer}>
              <FontAwesome5 name="user" size={18} color="#F97316" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={t('coachOnboarding.namePlaceholder')}
                value={name}
                onChangeText={setName}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('coachOnboarding.age')}</Text>
            <View style={styles.inputContainer}>
              <FontAwesome5 name="calendar" size={18} color="#F97316" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={t('coachOnboarding.agePlaceholder')}
                value={age}
                onChangeText={setAge}
                keyboardType="number-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('coachOnboarding.phone')}</Text>
            <View style={styles.inputContainer}>
              <FontAwesome5 name="phone" size={18} color="#F97316" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={t('coachOnboarding.phonePlaceholder')}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('coachOnboarding.experience')}</Text>
            <View style={styles.optionsRow}>
              {['beginner', 'intermediate', 'advanced'].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.optionButton,
                    experience === level && styles.optionButtonSelected
                  ]}
                  onPress={() => setExperience(level)}
                >
                  <Text style={[
                    styles.optionText,
                    experience === level && styles.optionTextSelected
                  ]}>
                    {t(`coachOnboarding.${level}`)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Team Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('teamManagement.teamDetails')}</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('teamManagement.teamName')}</Text>
            <View style={styles.inputContainer}>
              <FontAwesome5 name="users" size={18} color="#F97316" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={t('teamManagement.teamNamePlaceholder')}
                value={teamName}
                onChangeText={setTeamName}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('teamManagement.ageGroup')}</Text>
            <View style={styles.inputContainer}>
              <FontAwesome5 name="birthday-cake" size={18} color="#F97316" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={t('teamManagement.ageGroupPlaceholder')}
                value={ageGroup}
                onChangeText={setAgeGroup}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('teamManagement.season')}</Text>
            <View style={styles.inputContainer}>
              <FontAwesome5 name="calendar" size={18} color="#F97316" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={t('teamManagement.seasonPlaceholder')}
                value={season}
                onChangeText={setSeason}
              />
            </View>
          </View>
        </View>

        {/* Invite Code Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('teamManagement.inviteCode')}</Text>
          <Text style={styles.sectionSubtitle}>
            {t('teamManagement.inviteCodeDesc')}
          </Text>

          {inviteCode ? (
            <View style={styles.codeCard}>
              <View style={styles.codeHeader}>
                <FontAwesome5 name="ticket-alt" size={24} color="#F97316" />
                <Text style={styles.codeTitle}>{t('teamManagement.yourCode')}</Text>
              </View>
              <Text style={styles.codeText}>{inviteCode}</Text>
              <View style={styles.codeActions}>
                <TouchableOpacity
                  style={[styles.codeButton, { backgroundColor: '#10B981' }]}
                  onPress={handleCopyInviteCode}
                >
                  <FontAwesome5 name="copy" size={16} color="#FFFFFF" />
                  <Text style={styles.codeButtonText}>{t('teamManagement.copyCode')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.codeButton, { backgroundColor: '#F97316' }]}
                  onPress={handleGenerateInviteCode}
                >
                  <FontAwesome5 name="sync" size={16} color="#FFFFFF" />
                  <Text style={styles.codeButtonText}>{t('teamManagement.regenerate')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.generateButton}
              onPress={handleGenerateInviteCode}
            >
              <FontAwesome5 name="plus-circle" size={20} color="#FFFFFF" />
              <Text style={styles.generateButtonText}>
                {t('teamManagement.generateCode')}
              </Text>
            </TouchableOpacity>
          )}

          <View style={styles.infoBox}>
            <FontAwesome5 name="info-circle" size={16} color="#3B82F6" />
            <Text style={styles.infoText}>
              {t('teamManagement.inviteInfo')}
            </Text>
          </View>
        </View>

        {/* Account Actions Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('teamManagement.accountActions')}</Text>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleLogout}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#F59E0B' }]}>
              <FontAwesome5 name="sign-out-alt" size={18} color="#FFFFFF" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>{t('teamManagement.logout')}</Text>
              <Text style={styles.actionSubtitle}>{t('teamManagement.logoutDesc')}</Text>
            </View>
            <FontAwesome5 name="chevron-left" size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dangerActionButton}
            onPress={handleDeleteAccount}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#EF4444' }]}>
              <FontAwesome5 name="trash" size={18} color="#FFFFFF" />
            </View>
            <View style={styles.actionContent}>
              <Text style={[styles.actionTitle, { color: '#EF4444' }]}>{t('teamManagement.deleteAccount')}</Text>
              <Text style={styles.actionSubtitle}>{t('teamManagement.deleteAccountDesc')}</Text>
            </View>
            <FontAwesome5 name="chevron-left" size={16} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <FontAwesome5 name="save" size={18} color="#FFFFFF" />
          <Text style={styles.saveButtonText}>
            {saving ? t('common.saving') : t('common.save')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: '#1F2937',
  },
  codeCard: {
    backgroundColor: '#FFF7ED',
    borderRadius: 16,
    padding: 24,
    borderWidth: 2,
    borderColor: '#FDBA74',
    marginBottom: 16,
  },
  codeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  codeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  codeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#F97316',
    textAlign: 'center',
    letterSpacing: 4,
    marginBottom: 20,
    fontFamily: 'monospace',
  },
  codeActions: {
    flexDirection: 'row',
    gap: 12,
  },
  codeButton: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  codeButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  generateButton: {
    flexDirection: 'row',
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 16,
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1E40AF',
    lineHeight: 20,
    textAlign: 'right',
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  optionButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  optionButtonSelected: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  optionText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  optionTextSelected: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  dangerActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  actionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
});
