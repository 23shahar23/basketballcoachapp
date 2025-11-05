import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { collection, addDoc, query, getDocs, orderBy, Timestamp, doc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db, auth } from '../../config/firebase';

// Message interfaces
interface Player {
  id: string;
  name: string;
  level?: number;
  avatar?: string;
}

interface Message {
  id: string;
  title: string;
  content: string;
  recipients: string[]; // 'team' or player IDs
  recipientNames: string[];
  sentAt: Date;
  readBy: string[]; // player IDs who read the message
  type: 'team' | 'individual';
}

// Message templates
const MESSAGE_TEMPLATES = [
  {
    title: 'תזכורת לאימון',
    content: 'תזכורת: אימון מחר ב-{time} ב{location}. אנא הגיעו בזמן!',
  },
  {
    title: 'עבודה מצוינת',
    content: 'עבודה מצוינת היום! המשיכו כך והמשיכו להתאמן גם בבית.',
  },
  {
    title: 'הכנה למשחק',
    content: 'משחק חשוב מתקרב! בואו מוכנים, תאכלו טוב ותנוחו מספיק.',
  },
  {
    title: 'עידוד',
    content: 'שמתי לב להתקדמות שלכם! המשיכו לעבוד קשה ותראו תוצאות.',
  },
];

export default function CoachMessagesScreen() {
  const { t } = useTranslation();
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  // Form state
  const [messageTitle, setMessageTitle] = useState('');
  const [messageContent, setMessageContent] = useState('');
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>(['team']);

  // Load players
  const loadPlayers = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Get coach data to find team
      const coachDoc = await getDoc(doc(db, 'coaches', user.uid, 'profile', 'info'));
      const coachData = coachDoc.data();

      if (!coachData?.teamId) {
        // No team yet
        setPlayers([]);
        return;
      }

      // Get team players
      const playersRef = collection(db, 'coaches', user.uid, 'players');
      const querySnapshot = await getDocs(playersRef);

      const playersList: Player[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        playersList.push({
          id: doc.id,
          name: data.name || 'שחקן',
          level: data.level,
          avatar: data.avatar,
        });
      });

      setPlayers(playersList);
    } catch (error) {
      console.error('Error loading players:', error);
    }
  };

  // Load messages
  const loadMessages = async () => {
    try {
      setLoading(true);
      const user = auth.currentUser;
      if (!user) return;

      const messagesRef = collection(db, 'coaches', user.uid, 'messages');
      const q = query(messagesRef, orderBy('sentAt', 'desc'));
      const querySnapshot = await getDocs(q);

      const messagesList: Message[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        messagesList.push({
          id: doc.id,
          title: data.title,
          content: data.content,
          recipients: data.recipients || [],
          recipientNames: data.recipientNames || [],
          sentAt: data.sentAt.toDate(),
          readBy: data.readBy || [],
          type: data.type || 'team',
        });
      });

      setMessages(messagesList);
    } catch (error) {
      console.error('Error loading messages:', error);
      Alert.alert(t('common.error'), 'שגיאה בטעינת ההודעות');
    } finally {
      setLoading(false);
    }
  };

  // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadPlayers();
      loadMessages();
    }, [])
  );

  // Toggle recipient selection
  const toggleRecipient = (recipientId: string) => {
    if (recipientId === 'team') {
      // Select team (clear individual selections)
      setSelectedRecipients(['team']);
    } else {
      // Toggle individual player
      const isTeamSelected = selectedRecipients.includes('team');
      if (isTeamSelected) {
        // Switching from team to individual
        setSelectedRecipients([recipientId]);
      } else {
        // Toggle individual player
        if (selectedRecipients.includes(recipientId)) {
          const newRecipients = selectedRecipients.filter(id => id !== recipientId);
          // If no recipients left, default to team
          setSelectedRecipients(newRecipients.length > 0 ? newRecipients : ['team']);
        } else {
          setSelectedRecipients([...selectedRecipients, recipientId]);
        }
      }
    }
  };

  // Apply template
  const applyTemplate = (template: typeof MESSAGE_TEMPLATES[0]) => {
    setMessageTitle(template.title);
    setMessageContent(template.content);
    setShowTemplatesModal(false);
  };

  // Send message
  const handleSendMessage = async () => {
    if (!messageTitle.trim() || !messageContent.trim()) {
      Alert.alert(t('common.error'), 'אנא מלא כותרת ותוכן להודעה');
      return;
    }

    if (selectedRecipients.length === 0) {
      Alert.alert(t('common.error'), 'אנא בחר נמענים');
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) return;

      const messagesRef = collection(db, 'coaches', user.uid, 'messages');

      const isTeamMessage = selectedRecipients.includes('team');
      const recipientNames = isTeamMessage
        ? ['כל הקבוצה']
        : selectedRecipients.map(id => {
            const player = players.find(p => p.id === id);
            return player?.name || 'שחקן';
          });

      await addDoc(messagesRef, {
        title: messageTitle.trim(),
        content: messageContent.trim(),
        recipients: selectedRecipients,
        recipientNames,
        type: isTeamMessage ? 'team' : 'individual',
        sentAt: Timestamp.now(),
        readBy: [],
        createdAt: Timestamp.now(),
      });

      // Send notifications to players (will implement later with Firebase Cloud Messaging)
      // For now, just store the message

      // Reset form
      setMessageTitle('');
      setMessageContent('');
      setSelectedRecipients(['team']);
      setShowComposeModal(false);

      // Reload messages
      await loadMessages();

      Alert.alert(t('common.success'), 'ההודעה נשלחה בהצלחה');
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert(t('common.error'), 'שגיאה בשליחת ההודעה');
    }
  };

  // View message details
  const viewMessage = (message: Message) => {
    setSelectedMessage(message);
    setShowDetailModal(true);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('coach.messages.title')}</Text>
        <TouchableOpacity
          style={styles.composeButton}
          onPress={() => setShowComposeModal(true)}
        >
          <FontAwesome5 name="edit" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <FontAwesome5 name="comments" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>{t('coach.messages.noMessages')}</Text>
            <Text style={styles.emptySubtitle}>{t('coach.messages.noMessagesDesc')}</Text>

            <TouchableOpacity
              style={styles.sendButton}
              onPress={() => setShowComposeModal(true)}
            >
              <FontAwesome5 name="paper-plane" size={18} color="#FFFFFF" />
              <Text style={styles.sendButtonText}>{t('coach.messages.sendMessage')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.messagesList}>
            {messages.map((message) => (
              <TouchableOpacity
                key={message.id}
                style={styles.messageCard}
                onPress={() => viewMessage(message)}
              >
                <View style={styles.messageIcon}>
                  <FontAwesome5
                    name={message.type === 'team' ? 'users' : 'user'}
                    size={20}
                    color="#F97316"
                  />
                </View>

                <View style={styles.messageContent}>
                  <View style={styles.messageHeader}>
                    <Text style={styles.messageTitle} numberOfLines={1}>
                      {message.title}
                    </Text>
                    <Text style={styles.messageTime}>
                      {message.sentAt.toLocaleDateString('he-IL', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </Text>
                  </View>

                  <Text style={styles.messageRecipients} numberOfLines={1}>
                    אל: {message.recipientNames.join(', ')}
                  </Text>

                  <Text style={styles.messagePreview} numberOfLines={2}>
                    {message.content}
                  </Text>

                  {message.type === 'team' && (
                    <View style={styles.messageStats}>
                      <FontAwesome5 name="eye" size={12} color="#6B7280" />
                      <Text style={styles.messageStatsText}>
                        {message.readBy.length}/{players.length} קראו
                      </Text>
                    </View>
                  )}
                </View>

                <FontAwesome5 name="chevron-left" size={16} color="#D1D5DB" />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Compose Message Modal */}
      <Modal
        visible={showComposeModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowComposeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>הודעה חדשה</Text>
              <TouchableOpacity onPress={() => setShowComposeModal(false)}>
                <FontAwesome5 name="times" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Templates Button */}
              <TouchableOpacity
                style={styles.templatesButton}
                onPress={() => setShowTemplatesModal(true)}
              >
                <FontAwesome5 name="bolt" size={16} color="#F97316" />
                <Text style={styles.templatesButtonText}>השתמש בתבנית</Text>
              </TouchableOpacity>

              {/* Recipients */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>נמענים *</Text>

                {/* Team Option */}
                <TouchableOpacity
                  style={[
                    styles.recipientOption,
                    selectedRecipients.includes('team') && styles.recipientOptionSelected,
                  ]}
                  onPress={() => toggleRecipient('team')}
                >
                  <View style={styles.recipientCheckbox}>
                    {selectedRecipients.includes('team') && (
                      <FontAwesome5 name="check" size={12} color="#F97316" />
                    )}
                  </View>
                  <FontAwesome5 name="users" size={18} color="#6B7280" />
                  <Text style={styles.recipientName}>כל הקבוצה</Text>
                  <Text style={styles.recipientCount}>({players.length} שחקנים)</Text>
                </TouchableOpacity>

                {/* Individual Players */}
                {players.length > 0 && (
                  <>
                    <Text style={styles.sectionDivider}>או בחר שחקנים ספציפיים:</Text>
                    {players.map((player) => (
                      <TouchableOpacity
                        key={player.id}
                        style={[
                          styles.recipientOption,
                          selectedRecipients.includes(player.id) &&
                            !selectedRecipients.includes('team') &&
                            styles.recipientOptionSelected,
                        ]}
                        onPress={() => toggleRecipient(player.id)}
                        disabled={selectedRecipients.includes('team')}
                      >
                        <View style={styles.recipientCheckbox}>
                          {selectedRecipients.includes(player.id) &&
                            !selectedRecipients.includes('team') && (
                              <FontAwesome5 name="check" size={12} color="#F97316" />
                            )}
                        </View>
                        <FontAwesome5 name="user" size={16} color="#6B7280" />
                        <Text style={styles.recipientName}>{player.name}</Text>
                        {player.level && (
                          <View style={styles.playerLevel}>
                            <Text style={styles.playerLevelText}>LVL {player.level}</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    ))}
                  </>
                )}
              </View>

              {/* Title */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>כותרת *</Text>
                <TextInput
                  style={styles.input}
                  value={messageTitle}
                  onChangeText={setMessageTitle}
                  placeholder="לדוגמה: תזכורת לאימון מחר"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Content */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>תוכן ההודעה *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={messageContent}
                  onChangeText={setMessageContent}
                  placeholder="כתוב את ההודעה שלך כאן..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
              </View>

              {/* Buttons */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowComposeModal(false)}
                >
                  <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.sendButtonModal]}
                  onPress={handleSendMessage}
                >
                  <FontAwesome5 name="paper-plane" size={16} color="#FFFFFF" />
                  <Text style={styles.sendButtonModalText}>שלח</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Message Templates Modal */}
      <Modal
        visible={showTemplatesModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTemplatesModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>תבניות הודעות</Text>
              <TouchableOpacity onPress={() => setShowTemplatesModal(false)}>
                <FontAwesome5 name="times" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.templatesSubtitle}>
                בחר תבנית ועדכן אותה לפי הצורך
              </Text>

              {MESSAGE_TEMPLATES.map((template, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.templateCard}
                  onPress={() => applyTemplate(template)}
                >
                  <FontAwesome5 name="file-alt" size={20} color="#F97316" />
                  <View style={styles.templateContent}>
                    <Text style={styles.templateTitle}>{template.title}</Text>
                    <Text style={styles.templatePreview} numberOfLines={2}>
                      {template.content}
                    </Text>
                  </View>
                  <FontAwesome5 name="chevron-left" size={16} color="#D1D5DB" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Message Detail Modal */}
      <Modal
        visible={showDetailModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetailModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>פרטי הודעה</Text>
              <TouchableOpacity onPress={() => setShowDetailModal(false)}>
                <FontAwesome5 name="times" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {selectedMessage && (
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.detailSection}>
                  {/* Message Header */}
                  <View style={styles.detailHeader}>
                    <View
                      style={[
                        styles.detailIcon,
                        {
                          backgroundColor:
                            selectedMessage.type === 'team' ? '#FFF7ED' : '#DBEAFE',
                        },
                      ]}
                    >
                      <FontAwesome5
                        name={selectedMessage.type === 'team' ? 'users' : 'user'}
                        size={28}
                        color={selectedMessage.type === 'team' ? '#F97316' : '#3B82F6'}
                      />
                    </View>
                    <View style={styles.detailHeaderText}>
                      <Text style={styles.detailTitle}>{selectedMessage.title}</Text>
                      <Text style={styles.detailRecipients}>
                        אל: {selectedMessage.recipientNames.join(', ')}
                      </Text>
                    </View>
                  </View>

                  {/* Message Details */}
                  <View style={styles.detailRow}>
                    <FontAwesome5 name="calendar" size={16} color="#6B7280" />
                    <Text style={styles.detailText}>
                      {selectedMessage.sentAt.toLocaleDateString('he-IL', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>

                  {/* Message Content */}
                  <View style={styles.messageDetailContent}>
                    <Text style={styles.messageDetailText}>{selectedMessage.content}</Text>
                  </View>

                  {/* Read Receipts */}
                  {selectedMessage.type === 'team' && (
                    <View style={styles.readReceiptsSection}>
                      <Text style={styles.readReceiptsTitle}>
                        סטטוס קריאה ({selectedMessage.readBy.length}/{players.length})
                      </Text>
                      <View style={styles.readReceiptsList}>
                        {players.map((player) => {
                          const hasRead = selectedMessage.readBy.includes(player.id);
                          return (
                            <View key={player.id} style={styles.readReceiptItem}>
                              <FontAwesome5
                                name={hasRead ? 'check-circle' : 'circle'}
                                size={16}
                                color={hasRead ? '#10B981' : '#D1D5DB'}
                              />
                              <Text
                                style={[
                                  styles.readReceiptName,
                                  hasRead && styles.readReceiptNameRead,
                                ]}
                              >
                                {player.name}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  )}
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  composeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 24,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  sendButton: {
    flexDirection: 'row',
    backgroundColor: '#F97316',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    gap: 10,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  messagesList: {
    padding: 16,
    gap: 12,
  },
  messageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  messageIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  messageContent: {
    flex: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  messageTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  messageTime: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 8,
  },
  messageRecipients: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  messagePreview: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 6,
  },
  messageStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  messageStatsText: {
    fontSize: 12,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  modalScroll: {
    padding: 20,
  },
  templatesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF7ED',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: '#F97316',
  },
  templatesButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F97316',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#1F2937',
  },
  textArea: {
    height: 120,
    paddingTop: 14,
  },
  recipientOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    gap: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  recipientOptionSelected: {
    backgroundColor: '#FFF7ED',
    borderColor: '#F97316',
  },
  recipientCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipientName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  recipientCount: {
    fontSize: 13,
    color: '#6B7280',
  },
  playerLevel: {
    backgroundColor: '#F97316',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  playerLevelText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  sectionDivider: {
    fontSize: 13,
    color: '#6B7280',
    marginVertical: 8,
    marginLeft: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
    marginBottom: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  sendButtonModal: {
    backgroundColor: '#F97316',
    flexDirection: 'row',
    gap: 8,
  },
  sendButtonModalText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  templatesSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    textAlign: 'center',
  },
  templateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  templateContent: {
    flex: 1,
  },
  templateTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  templatePreview: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  detailSection: {
    marginBottom: 20,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  detailIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  detailHeaderText: {
    flex: 1,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  detailRecipients: {
    fontSize: 14,
    color: '#6B7280',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  detailText: {
    fontSize: 14,
    color: '#1F2937',
    flex: 1,
  },
  messageDetailContent: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
    marginBottom: 16,
  },
  messageDetailText: {
    fontSize: 15,
    color: '#1F2937',
    lineHeight: 22,
  },
  readReceiptsSection: {
    marginTop: 16,
  },
  readReceiptsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  readReceiptsList: {
    gap: 10,
  },
  readReceiptItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  readReceiptName: {
    fontSize: 15,
    color: '#6B7280',
  },
  readReceiptNameRead: {
    color: '#1F2937',
    fontWeight: '500',
  },
});
