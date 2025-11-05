import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, Platform } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db, auth } from '../../config/firebase';
import DateTimePicker from '@react-native-community/datetimepicker';

// Event interfaces
interface ScheduleEvent {
  id: string;
  type: 'practice' | 'game';
  title: string;
  date: Date;
  time: string;
  location: string;
  notes?: string;
  opponent?: string; // For games
  duration?: number; // in minutes
}

interface DaySchedule {
  date: Date;
  dayName: string;
  dayNumber: number;
  isToday: boolean;
  events: ScheduleEvent[];
}

export default function CoachScheduleScreen() {
  const { t } = useTranslation();
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDay());
  const [weekSchedule, setWeekSchedule] = useState<DaySchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [eventType, setEventType] = useState<'practice' | 'game'>('practice');
  const [showEventDetail, setShowEventDetail] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);

  // Form state
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [eventTime, setEventTime] = useState(new Date());
  const [eventLocation, setEventLocation] = useState('');
  const [eventNotes, setEventNotes] = useState('');
  const [eventOpponent, setEventOpponent] = useState('');
  const [eventDuration, setEventDuration] = useState('90');

  // Generate week schedule
  const getWeekSchedule = (events: ScheduleEvent[]): DaySchedule[] => {
    const today = new Date();
    const currentDay = today.getDay();
    const weekDays = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

    return weekDays.map((dayName, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - currentDay + index);

      // Filter events for this day
      const dayEvents = events.filter(event => {
        const eventDate = new Date(event.date);
        return eventDate.getDate() === date.getDate() &&
               eventDate.getMonth() === date.getMonth() &&
               eventDate.getFullYear() === date.getFullYear();
      });

      return {
        date,
        dayName,
        dayNumber: date.getDate(),
        isToday: index === currentDay,
        events: dayEvents.sort((a, b) => a.time.localeCompare(b.time)),
      };
    });
  };

  // Load events from Firebase
  const loadEvents = async () => {
    try {
      setLoading(true);
      const user = auth.currentUser;
      if (!user) return;

      const eventsRef = collection(db, 'coaches', user.uid, 'events');
      const q = query(eventsRef);
      const querySnapshot = await getDocs(q);

      const events: ScheduleEvent[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        events.push({
          id: doc.id,
          type: data.type,
          title: data.title,
          date: data.date.toDate(),
          time: data.time,
          location: data.location,
          notes: data.notes,
          opponent: data.opponent,
          duration: data.duration,
        });
      });

      setWeekSchedule(getWeekSchedule(events));
    } catch (error) {
      console.error('Error loading events:', error);
      Alert.alert(t('common.error'), 'שגיאה בטעינת האירועים');
    } finally {
      setLoading(false);
    }
  };

  // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadEvents();
    }, [])
  );

  // Add new event
  const handleAddEvent = async () => {
    if (!eventTitle.trim() || !eventLocation.trim()) {
      Alert.alert(t('common.error'), 'אנא מלא את כל השדות החובה');
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) return;

      const eventsRef = collection(db, 'coaches', user.uid, 'events');

      const hours = eventTime.getHours().toString().padStart(2, '0');
      const minutes = eventTime.getMinutes().toString().padStart(2, '0');
      const timeString = `${hours}:${minutes}`;

      await addDoc(eventsRef, {
        type: eventType,
        title: eventTitle.trim(),
        date: Timestamp.fromDate(eventDate),
        time: timeString,
        location: eventLocation.trim(),
        notes: eventNotes.trim(),
        opponent: eventType === 'game' ? eventOpponent.trim() : null,
        duration: parseInt(eventDuration) || 90,
        createdAt: Timestamp.now(),
      });

      // Reset form
      setEventTitle('');
      setEventLocation('');
      setEventNotes('');
      setEventOpponent('');
      setEventDuration('90');
      setEventDate(new Date());
      setEventTime(new Date());
      setShowAddModal(false);

      // Reload events
      await loadEvents();

      Alert.alert(t('common.success'), 'האירוע נוסף בהצלחה');
    } catch (error) {
      console.error('Error adding event:', error);
      Alert.alert(t('common.error'), 'שגיאה בהוספת האירוע');
    }
  };

  // Delete event
  const handleDeleteEvent = async (event: ScheduleEvent) => {
    Alert.alert(
      'מחיקת אירוע',
      'האם אתה בטוח שברצונך למחוק אירוע זה?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              const user = auth.currentUser;
              if (!user) return;

              await deleteDoc(doc(db, 'coaches', user.uid, 'events', event.id));
              setShowEventDetail(false);
              setSelectedEvent(null);
              await loadEvents();

              Alert.alert(t('common.success'), 'האירוע נמחק בהצלחה');
            } catch (error) {
              console.error('Error deleting event:', error);
              Alert.alert(t('common.error'), 'שגיאה במחיקת האירוע');
            }
          },
        },
      ]
    );
  };

  const selectedDayData = weekSchedule[selectedDay] || {
    date: new Date(),
    dayName: '',
    dayNumber: 0,
    isToday: false,
    events: [],
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('coach.schedule.title')}</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setEventType('practice');
            setShowAddModal(true);
          }}
        >
          <FontAwesome5 name="plus" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Week Calendar */}
          <View style={styles.calendarSection}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.weekDays}
            >
              {weekSchedule.map((day, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dayCard,
                    selectedDay === index && styles.dayCardActive,
                    day.isToday && styles.dayCardToday,
                  ]}
                  onPress={() => setSelectedDay(index)}
                >
                  <Text
                    style={[
                      styles.dayName,
                      selectedDay === index && styles.dayNameActive,
                      day.isToday && styles.dayNameToday,
                    ]}
                  >
                    {day.dayName}
                  </Text>
                  <Text
                    style={[
                      styles.dayNumber,
                      selectedDay === index && styles.dayNumberActive,
                      day.isToday && styles.dayNumberToday,
                    ]}
                  >
                    {day.dayNumber}
                  </Text>
                  {day.events.length > 0 && (
                    <View style={styles.eventIndicator}>
                      <Text style={styles.eventCount}>{day.events.length}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Selected Day Events */}
          <View style={styles.eventsSection}>
            <Text style={styles.sectionTitle}>
              {selectedDayData.isToday
                ? 'אירועים היום'
                : `אירועים ליום ${selectedDayData.dayName}`}
            </Text>

            {selectedDayData.events.length === 0 ? (
              <View style={styles.emptyState}>
                <FontAwesome5 name="calendar-alt" size={50} color="#D1D5DB" />
                <Text style={styles.emptyText}>אין אירועים</Text>
                <Text style={styles.emptySubtext}>
                  {selectedDayData.isToday
                    ? 'לחץ על + להוספת אימון או משחק'
                    : 'לא מתוכנן דבר ליום זה'}
                </Text>
              </View>
            ) : (
              <View style={styles.eventsList}>
                {selectedDayData.events.map((event) => (
                  <TouchableOpacity
                    key={event.id}
                    style={styles.eventCard}
                    onPress={() => {
                      setSelectedEvent(event);
                      setShowEventDetail(true);
                    }}
                  >
                    {/* Event Icon */}
                    <View
                      style={[
                        styles.eventIcon,
                        { backgroundColor: event.type === 'practice' ? '#FFF7ED' : '#DCFCE7' },
                      ]}
                    >
                      <FontAwesome5
                        name={event.type === 'practice' ? 'basketball-ball' : 'trophy'}
                        size={20}
                        color={event.type === 'practice' ? '#F97316' : '#10B981'}
                      />
                    </View>

                    {/* Event Info */}
                    <View style={styles.eventInfo}>
                      <View style={styles.eventHeader}>
                        <Text style={styles.eventTitle}>{event.title}</Text>
                        <View
                          style={[
                            styles.eventTypeBadge,
                            { backgroundColor: event.type === 'practice' ? '#F97316' : '#10B981' },
                          ]}
                        >
                          <Text style={styles.eventTypeText}>
                            {event.type === 'practice' ? 'אימון' : 'משחק'}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.eventMeta}>
                        <View style={styles.metaItem}>
                          <FontAwesome5 name="clock" size={12} color="#6B7280" />
                          <Text style={styles.metaText}>{event.time}</Text>
                        </View>
                        <View style={styles.metaItem}>
                          <FontAwesome5 name="map-marker-alt" size={12} color="#6B7280" />
                          <Text style={styles.metaText}>{event.location}</Text>
                        </View>
                        {event.opponent && (
                          <View style={styles.metaItem}>
                            <FontAwesome5 name="shield-alt" size={12} color="#6B7280" />
                            <Text style={styles.metaText}>נגד {event.opponent}</Text>
                          </View>
                        )}
                      </View>
                    </View>

                    <FontAwesome5 name="chevron-left" size={16} color="#D1D5DB" />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#F97316' }]}
              onPress={() => {
                setEventType('practice');
                setShowAddModal(true);
              }}
            >
              <FontAwesome5 name="basketball-ball" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>{t('coach.schedule.addPractice')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#10B981' }]}
              onPress={() => {
                setEventType('game');
                setShowAddModal(true);
              }}
            >
              <FontAwesome5 name="trophy" size={16} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>{t('coach.schedule.addGame')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Add Event Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {eventType === 'practice' ? 'הוספת אימון' : 'הוספת משחק'}
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <FontAwesome5 name="times" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Title */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>כותרת *</Text>
                <TextInput
                  style={styles.input}
                  value={eventTitle}
                  onChangeText={setEventTitle}
                  placeholder={eventType === 'practice' ? 'לדוגמה: אימון שישי' : 'לדוגמה: משחק ליגה'}
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Date */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>תאריך *</Text>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.inputText}>
                    {eventDate.toLocaleDateString('he-IL')}
                  </Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={eventDate}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(Platform.OS === 'ios');
                      if (selectedDate) {
                        setEventDate(selectedDate);
                      }
                    }}
                  />
                )}
              </View>

              {/* Time */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>שעה *</Text>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Text style={styles.inputText}>
                    {eventTime.getHours().toString().padStart(2, '0')}:
                    {eventTime.getMinutes().toString().padStart(2, '0')}
                  </Text>
                </TouchableOpacity>
                {showTimePicker && (
                  <DateTimePicker
                    value={eventTime}
                    mode="time"
                    display="default"
                    onChange={(event, selectedTime) => {
                      setShowTimePicker(Platform.OS === 'ios');
                      if (selectedTime) {
                        setEventTime(selectedTime);
                      }
                    }}
                  />
                )}
              </View>

              {/* Location */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>מיקום *</Text>
                <TextInput
                  style={styles.input}
                  value={eventLocation}
                  onChangeText={setEventLocation}
                  placeholder="לדוגמה: אולם ספורט הירוק"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Opponent (for games only) */}
              {eventType === 'game' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>יריב</Text>
                  <TextInput
                    style={styles.input}
                    value={eventOpponent}
                    onChangeText={setEventOpponent}
                    placeholder="שם הקבוצה היריבה"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              )}

              {/* Duration */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>משך (דקות)</Text>
                <TextInput
                  style={styles.input}
                  value={eventDuration}
                  onChangeText={setEventDuration}
                  placeholder="90"
                  keyboardType="number-pad"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Notes */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>הערות</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={eventNotes}
                  onChangeText={setEventNotes}
                  placeholder="הערות נוספות..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Buttons */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowAddModal(false)}
                >
                  <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={handleAddEvent}
                >
                  <Text style={styles.saveButtonText}>{t('common.save')}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Event Detail Modal */}
      <Modal
        visible={showEventDetail}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEventDetail(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>פרטי אירוע</Text>
              <TouchableOpacity onPress={() => setShowEventDetail(false)}>
                <FontAwesome5 name="times" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {selectedEvent && (
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <View
                      style={[
                        styles.detailIcon,
                        {
                          backgroundColor:
                            selectedEvent.type === 'practice' ? '#FFF7ED' : '#DCFCE7',
                        },
                      ]}
                    >
                      <FontAwesome5
                        name={selectedEvent.type === 'practice' ? 'basketball-ball' : 'trophy'}
                        size={32}
                        color={selectedEvent.type === 'practice' ? '#F97316' : '#10B981'}
                      />
                    </View>
                    <View style={styles.detailHeaderText}>
                      <Text style={styles.detailTitle}>{selectedEvent.title}</Text>
                      <View
                        style={[
                          styles.eventTypeBadge,
                          {
                            backgroundColor:
                              selectedEvent.type === 'practice' ? '#F97316' : '#10B981',
                          },
                        ]}
                      >
                        <Text style={styles.eventTypeText}>
                          {selectedEvent.type === 'practice' ? 'אימון' : 'משחק'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.detailRow}>
                    <FontAwesome5 name="calendar" size={18} color="#6B7280" />
                    <Text style={styles.detailText}>
                      {selectedEvent.date.toLocaleDateString('he-IL', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <FontAwesome5 name="clock" size={18} color="#6B7280" />
                    <Text style={styles.detailText}>
                      {selectedEvent.time} ({selectedEvent.duration || 90} דקות)
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <FontAwesome5 name="map-marker-alt" size={18} color="#6B7280" />
                    <Text style={styles.detailText}>{selectedEvent.location}</Text>
                  </View>

                  {selectedEvent.opponent && (
                    <View style={styles.detailRow}>
                      <FontAwesome5 name="shield-alt" size={18} color="#6B7280" />
                      <Text style={styles.detailText}>נגד {selectedEvent.opponent}</Text>
                    </View>
                  )}

                  {selectedEvent.notes && (
                    <View style={styles.notesSection}>
                      <Text style={styles.notesLabel}>הערות:</Text>
                      <Text style={styles.notesText}>{selectedEvent.notes}</Text>
                    </View>
                  )}
                </View>

                {/* Action Buttons */}
                <View style={styles.detailButtons}>
                  <TouchableOpacity
                    style={[styles.detailButton, styles.deleteButton]}
                    onPress={() => handleDeleteEvent(selectedEvent)}
                  >
                    <FontAwesome5 name="trash" size={16} color="#FFFFFF" />
                    <Text style={styles.detailButtonText}>מחק אירוע</Text>
                  </TouchableOpacity>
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
  addButton: {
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
  content: {
    paddingBottom: 40,
  },
  calendarSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  weekDays: {
    paddingHorizontal: 16,
    gap: 12,
  },
  dayCard: {
    width: 70,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dayCardActive: {
    backgroundColor: '#FFF7ED',
    borderColor: '#F97316',
  },
  dayCardToday: {
    borderColor: '#BFDBFE',
  },
  dayName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  dayNameActive: {
    color: '#F97316',
  },
  dayNameToday: {
    color: '#3B82F6',
  },
  dayNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  dayNumberActive: {
    color: '#F97316',
  },
  dayNumberToday: {
    color: '#3B82F6',
  },
  eventIndicator: {
    marginTop: 6,
    backgroundColor: '#F97316',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  eventCount: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  eventsSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  eventsList: {
    gap: 12,
  },
  eventCard: {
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
  eventIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  eventInfo: {
    flex: 1,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  eventTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 8,
  },
  eventTypeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  eventMeta: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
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
  inputText: {
    fontSize: 15,
    color: '#1F2937',
  },
  textArea: {
    height: 100,
    paddingTop: 14,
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
  saveButton: {
    backgroundColor: '#F97316',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  detailSection: {
    marginBottom: 20,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  detailIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  detailHeaderText: {
    flex: 1,
  },
  detailTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  detailText: {
    fontSize: 15,
    color: '#1F2937',
    flex: 1,
  },
  notesSection: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    color: '#1F2937',
    lineHeight: 20,
  },
  detailButtons: {
    gap: 12,
    marginTop: 10,
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  deleteButton: {
    backgroundColor: '#EF4444',
  },
  detailButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
