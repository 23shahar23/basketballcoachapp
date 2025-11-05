import { useRouter } from 'expo-router';
import { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, FlatList, NativeSyntheticEvent, NativeScrollEvent, Image } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { Asset } from 'expo-asset';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: 1,
    title: 'Get Coached by Pro Players',
    description: 'Learn from professional basketball players and certified coaches who know what it takes to succeed',
    icon: 'user-tie',
  },
  {
    id: 2,
    title: 'Track Progress & Achieve Goals',
    description: 'Monitor your skills, complete challenges, earn rewards, and watch yourself reach new heights every day',
    icon: 'chart-line',
  },
  {
    id: 3,
    title: 'Compete & Win Together',
    description: 'Challenge your friends, join special events, compete in tournaments, and win exclusive prizes',
    icon: 'trophy',
  },
];

export default function GetStartedScreen() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  // Preload images for next screens to ensure fast loading
  useEffect(() => {
    const preloadImages = async () => {
      try {
        // Preload the welcome screen mascot image
        await Asset.loadAsync([
          require('../assets/images/welcome-mascot-bg.png'),
        ]);
        console.log('✅ Mascot image preloaded successfully');
      } catch (error) {
        console.error('Error preloading images:', error);
      }
    };

    preloadImages();
  }, []);

  const handleNext = () => {
    // Go directly to welcome screen - users can swipe to explore slides if they want
    router.replace('/WelcomeScreen');
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentSlide(slideIndex);
  };

  const renderSlide = ({ item }: { item: typeof SLIDES[0] }) => (
    <View style={styles.slide}>
      {/* Image or Icon Container */}
      {item.id === 1 ? (
        // First slide - show coaching image
        <Image
          source={require('../assets/images/onboarding-coach.png')}
          style={styles.slideImage}
          resizeMode="contain"
        />
      ) : item.id === 2 ? (
        // Second slide - show progress/rewards image
        <Image
          source={require('../assets/images/onboarding-progress.png')}
          style={[styles.slideImage, styles.slideImageSecond]}
          resizeMode="contain"
        />
      ) : item.id === 3 ? (
        // Third slide - show competition/team image
        <Image
          source={require('../assets/images/onboarding-compete.png')}
          style={[styles.slideImage, styles.slideImageThird]}
          resizeMode="contain"
        />
      ) : (
        // Fallback - show orange circle with icon
        <View style={styles.iconContainer}>
          <Text style={styles.getStartedText}>Get Started</Text>
          <FontAwesome5 name={item.icon} size={60} color="#FFFFFF" />
        </View>
      )}

      {/* Title */}
      <Text style={styles.title}>{item.title}</Text>

      {/* Description */}
      <Text style={styles.description}>{item.description}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Swipeable slides */}
      <View style={styles.slidesContainer}>
        <FlatList
          ref={flatListRef}
          data={SLIDES}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id.toString()}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          bounces={false}
        />
      </View>

      {/* Pagination dots */}
      <View style={styles.pagination}>
        {SLIDES.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === currentSlide ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>

      {/* Get Started button */}
      <TouchableOpacity style={styles.button} onPress={handleNext}>
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  slidesContainer: {
    flex: 1,
  },
  slide: {
    width: width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  slideImage: {
    width: 250,
    height: 250,
    marginBottom: 40,
  },
  slideImageSecond: {
    marginTop: 30,
  },
  slideImageThird: {
    marginTop: 50,
  },
  iconContainer: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  getStartedText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  pagination: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 30,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotActive: {
    backgroundColor: '#F97316',
    width: 24,
  },
  dotInactive: {
    backgroundColor: '#D1D5DB',
  },
  button: {
    backgroundColor: '#F97316',
    marginHorizontal: 20,
    marginBottom: 40,
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
