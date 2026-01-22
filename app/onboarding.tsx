import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, Animated } from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    // Animate elements on load with sequence
    Animated.sequence([
      // First fade in the logo
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      // Then slide up and scale in the rest
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        })
      ])
    ]).start();
  }, []);

  const handleGetStarted = () => {
    // Add button press animation with scale
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0.95,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0.9,
          duration: 150,
          useNativeDriver: true,
        })
      ]),
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        })
      ])
    ]).start(() => router.push("/login"));
  };

  const handleSignIn = () => {
    router.push("/login");
  };

  return (
    <View style={styles.container}>
      {/* Background decorative elements with gradient effect */}
      <View style={styles.topCircle} />
      <View style={styles.middleCircle} />
      <View style={styles.bottomCircle} />
      
      {/* Main Content */}
      <View style={styles.content}>
        {/* Logo Section with enhanced visibility */}
        <Animated.View 
          style={[
            styles.logoSection,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          <View style={styles.logoWrapper}>
            <View style={styles.logoGlow} />
            <View style={styles.logoContainer}>
              <Image
                source={require("../assets/images/icon.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
          </View>
          <View style={styles.appNameContainer}>
            <Text style={styles.appNameFirst}>Medi</Text>
            <Text style={styles.appNameSecond}>Track</Text>
          </View>
          <Text style={styles.tagline}>Your Personal Health Companion</Text>
        </Animated.View>

        {/* Features List */}
        <Animated.View 
          style={[
            styles.featuresContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
            }
          ]}
        >
          <View style={styles.featureHeader}>
            <Text style={styles.featuresTitle}>Everything You Need</Text>
            <Text style={styles.featuresSubtitle}>Manage your health with ease</Text>
          </View>
          
          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: '#E8F7F1' }]}>
              <Text style={styles.iconText}>💊</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>Smart Medication Tracking</Text>
              <Text style={styles.featureDescription}>Never miss a dose with intelligent reminders and schedules</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: '#F0F9F5' }]}>
              <Text style={styles.iconText}>🏥</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>Pharmacy Directory</Text>
              <Text style={styles.featureDescription}>Find trusted pharmacies near you with detailed information</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: '#E8F7F1' }]}>
              <Text style={styles.iconText}>📋</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>Digital Prescriptions</Text>
              <Text style={styles.featureDescription}>Store and manage all your prescriptions in one secure place</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: '#F0F9F5' }]}>
              <Text style={styles.iconText}>🔔</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>Health Reminders</Text>
              <Text style={styles.featureDescription}>Get timely notifications for medications and appointments</Text>
            </View>
          </View>
        </Animated.View>

        {/* CTA Section */}
        <Animated.View 
          style={[
            styles.ctaContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <TouchableOpacity
            style={styles.button}
            onPress={handleGetStarted}
            activeOpacity={0.9}
          >
            <View style={styles.buttonContent}>
              <Text style={styles.buttonText}>Get Started</Text>
              <View style={styles.buttonIcon}>
                <Text style={styles.arrow}>→</Text>
              </View>
            </View>
            <Text style={styles.buttonSubtext}>Start your health journey today</Text>
          </TouchableOpacity>
          
          <View style={styles.alternativeContainer}>
            <Text style={styles.alternativeText}>Already have an account? </Text>
            <TouchableOpacity onPress={handleSignIn}>
              <Text style={styles.alternativeLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  topCircle: {
    position: 'absolute',
    top: -height * 0.2,
    right: -width * 0.15,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: '#E8F7F1',
    opacity: 0.8,
  },
  middleCircle: {
    position: 'absolute',
    top: height * 0.3,
    left: -width * 0.1,
    width: width * 0.4,
    height: width * 0.4,
    borderRadius: width * 0.2,
    backgroundColor: '#F0F9F5',
    opacity: 0.6,
  },
  bottomCircle: {
    position: 'absolute',
    bottom: -height * 0.15,
    left: width * 0.5,
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: '#E8F7F1',
    opacity: 0.7,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: height * 0.06,
    paddingBottom: height * 0.05,
  },
  // Logo Section - Enhanced with glow effect
  logoSection: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: height * 0.02,
  },
  logoWrapper: {
    position: 'relative',
    marginBottom: 25,
  },
  logoGlow: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
    borderRadius: 50,
    backgroundColor: 'rgba(74, 186, 140, 0.1)',
    shadowColor: '#4ABA8C',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 30,
  },
  logoContainer: {
    width: 150,
    height: 150,
    borderRadius: 35,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#4ABA8C",
    shadowOffset: {
      width: 0,
      height: 15,
    },
    shadowOpacity: 0.35,
    shadowRadius: 30,
    elevation: 20,
    borderWidth: 4,
    borderColor: "#4ABA8C",
    position: 'relative',
    zIndex: 10,
  },
  logo: {
    width: 100,
    height: 100,
  },
  appNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  appNameFirst: {
    fontSize: 42,
    fontWeight: '900',
    color: '#1F2937',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  appNameSecond: {
    fontSize: 42,
    fontWeight: '900',
    color: '#4ABA8C',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(74, 186, 140, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  tagline: {
    fontSize: 18,
    color: '#6B7280',
    fontWeight: '600',
    letterSpacing: 0.3,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  // Features Section
  featuresContainer: {
    marginBottom: 30,
  },
  featureHeader: {
    marginBottom: 25,
    alignItems: 'center',
  },
  featuresTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 8,
  },
  featuresSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 8,
    borderWidth: 1.5,
    borderColor: '#E3EDE8',
  },
  featureIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 18,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
  },
  iconText: {
    fontSize: 28,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 6,
  },
  featureDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  // CTA Section
  ctaContainer: {
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#4ABA8C',
    borderRadius: 20,
    paddingVertical: 22,
    paddingHorizontal: 24,
    marginBottom: 25,
    width: '100%',
    shadowColor: '#4ABA8C',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 12,
    borderWidth: 2,
    borderColor: '#3AA57A',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginRight: 12,
    letterSpacing: 0.5,
  },
  buttonIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  buttonSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    fontWeight: '500',
  },
  alternativeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alternativeText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  alternativeLink: {
    fontSize: 16,
    color: '#4ABA8C',
    fontWeight: '700',
    textDecorationLine: 'underline',
    marginLeft: 4,
  },
});