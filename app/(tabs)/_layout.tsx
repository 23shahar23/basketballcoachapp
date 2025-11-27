import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet } from 'react-native';
import { useState, useEffect } from 'react';
import { auth, db } from '../../config/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';

function TabIcon({ name, outlineName, color, size, focused }: {
  name: keyof typeof Ionicons.glyphMap;
  outlineName: keyof typeof Ionicons.glyphMap;
  color: string;
  size: number;
  focused: boolean;
}) {
  return (
    <Ionicons name={focused ? name : outlineName} size={size} color={color} />
  );
}

function TabBarBadge({ count }: { count: number }) {
  if (count === 0) return null;

  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{count > 9 ? '9+' : count}</Text>
    </View>
  );
}

export default function TabLayout() {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadUnreadCount();

    // Refresh count every 30 seconds
    const interval = setInterval(loadUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadUnreadCount = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Get player's coach ID
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) return;

      const userData = userDoc.data();
      if (!userData.coachId) return;

      const coachId = userData.coachId;
      let count = 0;

      // Count unread messages
      const messagesRef = collection(db, 'coaches', coachId, 'messages');
      const messagesSnapshot = await getDocs(messagesRef);

      messagesSnapshot.forEach((messageDoc) => {
        const data = messageDoc.data();
        if (!data.readBy?.includes(user.uid)) {
          count++;
        }
      });

      // Count unseen challenges
      const challengesRef = collection(db, 'coaches', coachId, 'challenges');
      const challengesQuery = query(challengesRef, where('active', '==', true));
      const challengesSnapshot = await getDocs(challengesQuery);

      challengesSnapshot.forEach((challengeDoc) => {
        const data = challengeDoc.data();
        if (!data.seenBy?.includes(user.uid)) {
          count++;
        }
      });

      setUnreadCount(count);
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#F97316',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
      screenListeners={{
        state: () => {
          // Reload count when navigation state changes
          loadUnreadCount();
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'בית',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name="home"
              outlineName="home-outline"
              color={color}
              size={size}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'לוח זמנים',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name="calendar"
              outlineName="calendar-outline"
              color={color}
              size={size}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="videos"
        options={{
          title: 'סרטונים',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name="videocam"
              outlineName="videocam-outline"
              color={color}
              size={size}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="team"
        options={{
          title: 'קבוצה',
          tabBarIcon: ({ color, size, focused }) => (
            <View>
              <Ionicons name={focused ? "people" : "people-outline"} size={size} color={color} />
              <TabBarBadge count={unreadCount} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    right: -6,
    top: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
});
