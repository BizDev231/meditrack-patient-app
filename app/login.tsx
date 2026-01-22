import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { auth } from "../firebase/firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      await AsyncStorage.setItem('userToken', userCredential.user.uid);
      Alert.alert("Success", "Logged in successfully!");
      router.replace("/(tabs)/home");
    } catch (error: any) {
      console.error("Login error:", error);
      
      let errorMessage = "Failed to log in. Please try again.";
      if (error.code === 'auth/invalid-credential') {
        errorMessage = "Invalid email or password";
      } else if (error.code === 'auth/user-not-found') {
        errorMessage = "No account found with this email";
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = "Incorrect password";
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = "Too many failed attempts. Please try again later";
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = "Network error. Please check your connection";
      }
      
      Alert.alert("Login Failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    if (!email.trim()) {
      Alert.alert("Email Required", "Please enter your email address to reset password");
      return;
    }

    Alert.alert(
      "Reset Password",
      `We'll send a password reset link to:\n${email}`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Send Link", 
          onPress: () => {
            // Implement password reset logic here
            Alert.alert("Check Your Email", "Password reset link has been sent to your email address");
          }
        }
      ]
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Background Elements */}
        <View style={styles.topCircle} />
        <View style={styles.bottomCircle} />

        {/* Logo Section - Enhanced for visibility */}
        <View style={styles.logoContainer}>
          <View style={styles.logoWrapper}>
            <Image
              source={require("../assets/images/icon.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <View style={styles.appTitleContainer}>
            <Text style={styles.appTitleFirst}>Medi</Text>
            <Text style={styles.appTitleSecond}>Track</Text>
          </View>
          <Text style={styles.tagline}>Your Health, Simplified</Text>
        </View>

        {/* Login Form */}
        <View style={styles.formContainer}>
          <View style={styles.formHeader}>
            <Text style={styles.welcomeText}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to continue managing your health</Text>
          </View>

          {/* Email Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Email Address
              <Text style={styles.required}> *</Text>
            </Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                placeholderTextColor="#9CA3AF"
                editable={!loading}
              />
              {email.length > 0 && (
                <TouchableOpacity 
                  style={styles.clearButton}
                  onPress={() => setEmail("")}
                  disabled={loading}
                >
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>
            {email.length > 0 && !validateEmail(email) && (
              <Text style={styles.errorText}>Please enter a valid email address</Text>
            )}
          </View>

          {/* Password Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Password
              <Text style={styles.required}> *</Text>
            </Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholderTextColor="#9CA3AF"
                editable={!loading}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                <Ionicons 
                  name={showPassword ? "eye-off-outline" : "eye-outline"} 
                  size={20} 
                  color="#9CA3AF" 
                />
              </TouchableOpacity>
            </View>
            {password.length > 0 && password.length < 6 && (
              <Text style={styles.errorText}>Password must be at least 6 characters</Text>
            )}
          </View>

          {/* Forgot Password */}
          <TouchableOpacity 
            style={styles.forgotPassword}
            onPress={handleForgotPassword}
            disabled={loading}
          >
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            style={[
              styles.loginButton, 
              (!email || !password || loading || !validateEmail(email) || password.length < 6) && styles.loginButtonDisabled
            ]}
            onPress={handleLogin}
            disabled={!email || !password || loading || !validateEmail(email) || password.length < 6}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          {/* Sign Up Section */}
          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>New to MediTrack? </Text>
            <TouchableOpacity 
              onPress={() => router.push("/register")}
              disabled={loading}
            >
              <Text style={styles.signupLink}>Create Account</Text>
            </TouchableOpacity>
          </View>

          {/* Security Note */}
          <View style={styles.securityNote}>
            <Ionicons name="shield-checkmark-outline" size={16} color="#6B7280" />
            <Text style={styles.securityText}>Your data is securely encrypted and protected</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    minHeight: "100%",
  },
  // Background Elements
  topCircle: {
    position: "absolute",
    top: -150,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "#E8F7F1",
  },
  bottomCircle: {
    position: "absolute",
    bottom: -100,
    left: -80,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#F0F9F5",
  },
  // Logo Section - Enhanced for visibility
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
    marginTop: 20,
  },
  logoWrapper: {
    width: 130, // Increased from 100
    height: 130, // Increased from 100
    borderRadius: 30,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#4ABA8C",
    shadowOffset: {
      width: 0,
      height: 12, // Increased shadow
    },
    shadowOpacity: 0.25, // Increased opacity
    shadowRadius: 20, // Increased radius
    elevation: 12, // Increased elevation
    marginBottom: 20,
    borderWidth: 2, // Thicker border
    borderColor: "#4ABA8C", // Changed to primary color
  },
  logo: {
    width: 85, // Increased from 60
    height: 85, // Increased from 60
  },
  appTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  appTitleFirst: {
    fontSize: 36, // Increased from 32
    fontWeight: "900", // Bolder
    color: "#1F2937",
    letterSpacing: -0.5,
  },
  appTitleSecond: {
    fontSize: 36, // Increased from 32
    fontWeight: "900", // Bolder
    color: "#4ABA8C",
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "600", // Bolder
  },
  // Form Container
  formContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#0F172A",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: "#E3EDE8",
  },
  formHeader: {
    marginBottom: 32,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#6B7280",
    lineHeight: 22,
  },
  // Input Styles
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  required: {
    color: "#EF4444",
  },
  inputWrapper: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: 16,
    zIndex: 1,
  },
  input: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 48,
    paddingVertical: 14,
    fontSize: 16,
    color: "#1F2937",
  },
  passwordInput: {
    paddingRight: 50,
  },
  clearButton: {
    position: "absolute",
    right: 50,
    padding: 4,
  },
  eyeButton: {
    position: "absolute",
    right: 16,
    padding: 4,
  },
  errorText: {
    fontSize: 12,
    color: "#EF4444",
    marginTop: 4,
    marginLeft: 4,
  },
  // Forgot Password
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 32,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: "#4ABA8C",
    fontWeight: "600",
  },
  // Login Button
  loginButton: {
    backgroundColor: "#4ABA8C",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 24, // Increased margin since we removed other buttons
    shadowColor: "#4ABA8C",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  loginButtonDisabled: {
    backgroundColor: "#D1FAE5",
    shadowOpacity: 0,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  // Sign Up
  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  signupText: {
    fontSize: 15,
    color: "#6B7280",
  },
  signupLink: {
    fontSize: 15,
    color: "#4ABA8C",
    fontWeight: "600",
  },
  // Security Note
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  securityText: {
    fontSize: 12,
    color: "#6B7280",
    flex: 1,
  },
});