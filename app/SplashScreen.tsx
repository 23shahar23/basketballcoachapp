import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

export default function SplashScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Breathing animation - smooth scale in/out like Peloton
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Simple calm text at top */}
      <Animated.View style={[styles.topContent, { opacity: fadeAnim }]}>
        <Text style={styles.breatheInText}>Get Ready</Text>
      </Animated.View>

      {/* Large breathing circle (like Peloton blob) */}
      <Animated.View
        style={[
          styles.blobContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.blob}>
          {/* Calm peaceful face */}
          <View style={styles.face}>
            <View style={styles.eyesClosed}>
              <View style={styles.eyeLeft} />
              <View style={styles.eyeRight} />
            </View>
            <View style={styles.calmSmile} />
          </View>
        </View>
      </Animated.View>

      {/* Bottom text */}
      <Animated.View style={[styles.bottomContent, { opacity: fadeAnim }]}>
        <Text style={styles.appNameBottom}>Level Up</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F97316',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 100,
  },
  topContent: {
    alignItems: 'center',
    marginTop: 40,
  },
  breatheInText: {
    fontSize: 36,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  blobContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  blob: {
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  face: {
    alignItems: 'center',
  },
  eyesClosed: {
    flexDirection: 'row',
    gap: 40,
    marginBottom: 30,
  },
  eyeLeft: {
    width: 30,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#1F2937',
  },
  eyeRight: {
    width: 30,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#1F2937',
  },
  calmSmile: {
    width: 60,
    height: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    borderWidth: 3,
    borderTopWidth: 0,
    borderColor: '#1F2937',
  },
  bottomContent: {
    alignItems: 'center',
    marginBottom: 40,
  },
  appNameBottom: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
});
