import { router } from "expo-router";
import { FirebaseError } from "firebase/app";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { auth, db } from "../firebase/firebaseConfig";

export default function RegisterScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleRegister = async () => {
    if (!fullName || !email || !password || !confirmPassword) {
      alert("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      // 🔐 Create Auth Account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      // 🧾 Save User Profile to Firestore
      await setDoc(doc(db, "users", user.uid), {
        fullName: fullName,
        email: email,
        role: "patient", // future-ready (patient / pharmacy_owner / admin)
        createdAt: serverTimestamp(),
      });

      console.log("User registered & saved:", user.uid);

      router.replace("/(tabs)/home");
    } catch (error) {
      const err = error as FirebaseError;

      switch (err.code) {
        case "auth/email-already-in-use":
          alert("This email is already registered. Please log in.");
          break;
        case "auth/invalid-email":
          alert("Invalid email address.");
          break;
        case "auth/weak-password":
          alert("Password must be at least 6 characters.");
          break;
        default:
          alert(err.message);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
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
        
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Join MediTrack and manage your healthcare digitally
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor="#999"
          value={fullName}
          onChangeText={setFullName}
        />

        <TextInput
          style={styles.input}
          placeholder="Email address"
          placeholderTextColor="#999"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#999"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TextInput
          style={styles.input}
          placeholder="Confirm Password"
          placeholderTextColor="#999"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <TouchableOpacity style={styles.button} onPress={handleRegister}>
          <Text style={styles.buttonText}>Sign Up</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace("/login")}>
          <Text style={styles.linkText}>
            Already have an account? <Text style={styles.link}>Login</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingVertical: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#4ABA8C",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 15,
    color: "#666",
    marginBottom: 25,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: "#FAFAFA",
  },
  button: {
    backgroundColor: "#4ABA8C",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5,
    marginBottom: 20,
  },
   logoContainer: {
    alignItems: "center",
    marginBottom: 40,
    marginTop: 20,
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
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  linkText: {
    textAlign: "center",
    fontSize: 14,
    color: "#555",
  },
  link: {
    color: "#4ABA8C",
    fontWeight: "600",
  },
});
