import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { auth, db } from "../../firebase/firebaseConfig";

type Medication = {
  id: string;
  name: string;
  dosage: string;
  frequency?: string;
  times?: string[];
  remindersEnabled?: boolean;
  notes?: string;
};

export default function MedicationsScreen() {
  const router = useRouter();
  const [medications, setMedications] = useState<Medication[]>([]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const medsRef = collection(db, "users", user.uid, "medications");
    const q = query(medsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const meds: Medication[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Medication, "id">),
      }));
      setMedications(meds);
    });

    return unsubscribe;
  }, []);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Medications</Text>
        <Text style={styles.subtitle}>
          Track your medications and receive timely reminders
        </Text>
      </View>

      {/* Add Medication */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.card, styles.cardHighlight]}
          onPress={() => router.push("/add-medication")}
          activeOpacity={0.85}
        >
          <View style={styles.cardRow}>
            <View>
              <Text style={styles.cardTitle}>Add Medication</Text>
              <Text style={styles.cardDesc}>
                Create a medication and reminder schedule
              </Text>
            </View>
            <View style={[styles.cardIcon, styles.cardIconHighlight]}>
              <Ionicons name="add" size={22} color="#4ABA8C" />
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Medications List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Medications</Text>

        {medications.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="medical-outline" size={26} color="#4ABA8C" />
            </View>
            <Text style={styles.emptyText}>No medications yet</Text>
            <Text style={styles.emptySubText}>
              Add medications to get reminders and stay consistent.
            </Text>
          </View>
        ) : (
          medications.map((item) => (
            <Pressable
              key={item.id}
              onPress={() =>
                router.push({
                  pathname: "/edit-medication",
                  params: { id: item.id },
                })
              }
              style={styles.card}
            >
              <View style={styles.cardRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.name}</Text>

                  <Text style={styles.cardDesc}>
                    Dosage: {item.dosage}
                  </Text>

                  {item.frequency && (
                    <Text style={styles.cardDesc}>
                      Frequency: {item.frequency}
                    </Text>
                  )}

                  {item.times?.length ? (
                    <Text style={styles.cardDesc}>
                      Times: {item.times.join(", ")}
                    </Text>
                  ) : null}

                  <View style={styles.reminderRow}>
                    <Ionicons
                      name={
                        item.remindersEnabled
                          ? "notifications"
                          : "notifications-off"
                      }
                      size={14}
                      color={item.remindersEnabled ? "#4ABA8C" : "#9CA3AF"}
                    />
                    <Text
                      style={[
                        styles.reminderText,
                        !item.remindersEnabled && { color: "#9CA3AF" },
                      ]}
                    >
                      {item.remindersEnabled
                        ? "Reminders enabled"
                        : "Reminders off"}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardIcon}>
                  <Ionicons name="medical" size={20} color="#4ABA8C" />
                </View>
              </View>
            </Pressable>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 30,
  },

  header: { marginBottom: 32 },
  greeting: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1F2937",
    marginBottom: 8,
  },
  subtitle: { fontSize: 16, color: "#6B7280", lineHeight: 22 },

  actions: { marginBottom: 32 },

  section: { marginBottom: 32 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 16,
  },

  card: {
    backgroundColor: "#F9FBFA",
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E3EDE8",
  },

  cardHighlight: {
    borderLeftWidth: 4,
    borderLeftColor: "#4ABA8C",
    backgroundColor: "#E8F7F1",
  },

  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 6,
  },

  cardDesc: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },

  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 6,
  },

  reminderText: {
    fontSize: 13,
    color: "#4ABA8C",
  },

  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(74,186,140,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },

  cardIconHighlight: {
    backgroundColor: "rgba(74,186,140,0.15)",
  },

  emptyCard: {
    backgroundColor: "#F9FBFA",
    padding: 28,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E3EDE8",
    borderStyle: "dashed",
  },

  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(74,186,140,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 6,
  },

  emptySubText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
  },
});
