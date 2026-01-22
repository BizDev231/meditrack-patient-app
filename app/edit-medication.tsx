import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../firebase/firebaseConfig";

export default function EditMedicationScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [loading, setLoading] = useState(true);

  // 🧾 Core
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [notes, setNotes] = useState("");

  // 🔔 Reminders
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [morningTime, setMorningTime] = useState("08:00");
  const [eveningTime, setEveningTime] = useState("20:00");

  // 📦 Inventory
  const [pillsRemaining, setPillsRemaining] = useState("");

  // Load medication
  useEffect(() => {
    const loadMedication = async () => {
      try {
        const userId = auth.currentUser?.uid;
        if (!userId || !id) return;

        const ref = doc(db, "users", userId, "medications", id.toString());
        const snap = await getDoc(ref);

        if (!snap.exists()) {
          Alert.alert("Error", "Medication not found");
          router.back();
          return;
        }

        const data = snap.data();

        setName(data.name ?? "");
        setDosage(data.dosage ?? "");
        setFrequency(data.frequency ?? "");
        setNotes(data.notes ?? "");

        setRemindersEnabled(data.remindersEnabled ?? true);
        setMorningTime(data.reminderTimes?.[0] ?? "08:00");
        setEveningTime(data.reminderTimes?.[1] ?? "20:00");

        setPillsRemaining(
          data.pillsRemaining !== null && data.pillsRemaining !== undefined
            ? String(data.pillsRemaining)
            : ""
        );
      } catch {
        Alert.alert("Error", "Failed to load medication");
      } finally {
        setLoading(false);
      }
    };

    loadMedication();
  }, [id]);

  // Update medication
  const handleUpdate = async () => {
    if (!name || !dosage || !frequency) {
      Alert.alert("Missing fields", "Please fill in all required fields.");
      return;
    }

    try {
      const userId = auth.currentUser?.uid;
      if (!userId || !id) return;

      await updateDoc(doc(db, "users", userId, "medications", id.toString()), {
        name,
        dosage,
        frequency,
        notes,
        remindersEnabled,
        reminderTimes: remindersEnabled ? [morningTime, eveningTime] : [],
        pillsRemaining: pillsRemaining ? Number(pillsRemaining) : null,
        updatedAt: serverTimestamp(),
      });

      Alert.alert("Success", "Medication updated successfully!");
      router.back();
    } catch {
      Alert.alert("Error", "Failed to update medication");
    }
  };

  // Delete medication
  const handleDelete = () => {
    Alert.alert("Delete Medication", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const userId = auth.currentUser?.uid;
            if (!userId || !id) return;

            await deleteDoc(
              doc(db, "users", userId, "medications", id.toString())
            );

            Alert.alert("Deleted", "Medication removed");
            router.back();
          } catch {
            Alert.alert("Error", "Failed to delete medication");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <Text>Loading medication...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Floating Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="chevron-back" size={26} color="#1F2937" />
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Edit Medication</Text>
        <Text style={styles.subtitle}>
          Update details and reminder schedule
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

      {/* Reminders */}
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

      {/* Inventory */}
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

      {/* Actions */}
      <TouchableOpacity style={styles.button} onPress={handleUpdate}>
        <Ionicons name="save-outline" size={20} color="#FFFFFF" />
        <Text style={styles.buttonText}>Update Medication</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#EF4444", marginTop: 14 }]}
        onPress={handleDelete}
      >
        <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
        <Text style={styles.buttonText}>Delete Medication</Text>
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
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  /* Back Button */
  backButton: {
    position: "absolute",
    top: 48,
    left: 16,
    zIndex: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 6,
    elevation: 2,
  },

  header: {
    marginBottom: 28,
    paddingLeft: 28, // spacing so title doesn't clash with back button
  },
  greeting: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1F2937",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
  },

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
