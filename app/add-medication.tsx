import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";

export default function AddMedicationScreen() {
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [notes, setNotes] = useState("");

  // 🔔 Reminder states
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [morningTime, setMorningTime] = useState("08:00");
  const [eveningTime, setEveningTime] = useState("20:00");

  // 📦 Inventory
  const [pillsRemaining, setPillsRemaining] = useState("");

  const handleSave = async () => {
    if (!name || !dosage || !frequency) {
      Alert.alert("Missing fields", "Please fill in all required fields.");
      return;
    }

    const userId = auth.currentUser?.uid;
    if (!userId) {
      Alert.alert("Error", "User not authenticated");
      return;
    }

    try {
      // Add medication to Firestore
      const docRef = await addDoc(collection(db, "users", userId, "medications"), {
        name,
        dosage,
        frequency,
        notes,
        remindersEnabled,
        reminderTimes: remindersEnabled ? [morningTime, eveningTime] : [],
        startDate: new Date(),
        endDate: null,
        pillsRemaining: pillsRemaining ? Number(pillsRemaining) : null,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // // 🔔 Schedule reminders
      // if (remindersEnabled && [morningTime, eveningTime].length > 0) {
      //   await scheduleMedicationReminders({
      //     id: docRef.id,
      //     name,
      //     dosage,
      //     reminderTimes: [morningTime, eveningTime],
      //   });
      // }

      Alert.alert("Success", "Medication added successfully!");
      router.back();
    } catch (error) {
      console.error("Error adding medication:", error);
      Alert.alert("Error", "Failed to save medication.");
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Add Medication</Text>
        <Text style={styles.subtitle}>
          Enter details to track and receive reminders
        </Text>
      </View>

      {/* Medication Details */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Medication Details</Text>

        <TextInput
          style={styles.input}
          placeholder="Medication name"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="Dosage (e.g. 500mg)"
          value={dosage}
          onChangeText={setDosage}
        />

        <TextInput
          style={styles.input}
          placeholder="Frequency (e.g. Twice daily)"
          value={frequency}
          onChangeText={setFrequency}
        />

        <TextInput
          style={[styles.input, { height: 90 }]}
          placeholder="Additional notes (optional)"
          multiline
          value={notes}
          onChangeText={setNotes}
        />
      </View>

      {/* 🔔 Reminder Settings */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Reminders</Text>

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Enable reminders</Text>
          <Switch
            value={remindersEnabled}
            onValueChange={setRemindersEnabled}
            trackColor={{ true: "#4ABA8C" }}
          />
        </View>

        {remindersEnabled && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Morning time (HH:mm)"
              value={morningTime}
              onChangeText={setMorningTime}
            />

            <TextInput
              style={styles.input}
              placeholder="Evening time (HH:mm)"
              value={eveningTime}
              onChangeText={setEveningTime}
            />
          </>
        )}
      </View>

      {/* 📦 Inventory */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Inventory (Optional)</Text>

        <TextInput
          style={styles.input}
          placeholder="Pills remaining"
          keyboardType="numeric"
          value={pillsRemaining}
          onChangeText={setPillsRemaining}
        />
      </View>

      {/* Save */}
      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Ionicons name="save-outline" size={20} color="#FFFFFF" />
        <Text style={styles.buttonText}>Save Medication</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
        <Text style={styles.cancel}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 40,
  },
  header: { marginBottom: 28 },
  greeting: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1F2937",
    marginBottom: 8,
  },
  subtitle: { fontSize: 16, color: "#6B7280" },
  card: {
    backgroundColor: "#F9FBFA",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E3EDE8",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    color: "#1F2937",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3EDE8",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 14,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },
  button: {
    backgroundColor: "#4ABA8C",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  cancel: {
    textAlign: "center",
    color: "#4ABA8C",
    fontWeight: "600",
  },
});
