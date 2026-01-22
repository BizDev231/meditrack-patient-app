import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { User, onAuthStateChanged, signOut } from "firebase/auth";
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  onSnapshot,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../../firebase/firebaseConfig";

type ReminderItem = {
  id: string;
  name: string;
  time: string;
  formattedTime: string;
};

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [fullName, setFullName] = useState<string>("Patient");
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timeInterval);
  }, []);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (!currentUser) return;

      /** 🔹 Fetch user profile (full name) */
      const userDocRef = doc(db, "users", currentUser.uid);
      const userSnap = await getDoc(userDocRef);

      if (userSnap.exists()) {
        const data = userSnap.data();
        setFullName(data.fullName || "Patient");
      }

      const medsRef = collection(db, "users", currentUser.uid, "medications");

      const unsubscribeSnapshot = onSnapshot(
        medsRef,
        (snapshot) => {
          const now = new Date();
          const today = now.toISOString().split("T")[0];
          let upcoming: ReminderItem[] = [];

          snapshot.forEach((doc) => {
            const data = doc.data();

            if (!data.isActive) return;

            const startDate: Date = data.startDate
              ? (data.startDate as Timestamp).toDate()
              : now;
            const endDate: Date = data.endDate
              ? (data.endDate as Timestamp).toDate()
              : new Date(8640000000000000);

            if (now < startDate || now > endDate) return;

            data.reminderTimes?.forEach((time: string) => {
              const reminderDate = new Date(`${today}T${time}:00`);
              if (reminderDate > now) {
                const timeDate = new Date(`${today}T${time}:00`);
                const formattedTime = timeDate.toLocaleTimeString([], {
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                });

                const timeDiff = reminderDate.getTime() - now.getTime();
                const minutesUntil = Math.floor(timeDiff / (1000 * 60));

                upcoming.push({
                  id: doc.id,
                  name: data.name,
                  time,
                  formattedTime,
                });
              }
            });
          });

          upcoming.sort((a, b) => a.time.localeCompare(b.time));
          setReminders(upcoming.slice(0, 5));
          setLoading(false);
        },
        (error) => {
          console.log("Error fetching reminders:", error);
          setLoading(false);
        }
      );

      return () => unsubscribeSnapshot();
    });

    return () => unsubscribeAuth();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/login");
  };

  const getTimeOfDay = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Morning";
    if (hour < 17) return "Afternoon";
    return "Evening";
    };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              Good {getTimeOfDay()}, {fullName}!
            </Text>
            <Text style={styles.subtitle}>
              {currentTime.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </View>
          {/* <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => router.push("/profile")}
          >
            <Ionicons name="person-circle" size={40} color="#4ABA8C" />
          </TouchableOpacity> */}
        </View>

        {/* Stats Overview */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#E8F7F1" }]}>
              <MaterialIcons name="medication" size={24} color="#4ABA8C" />
            </View>
            <Text style={styles.statNumber}>{reminders.length}</Text>
            <Text style={styles.statLabel}>Upcoming Today</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#FFF4E6" }]}>
              <Ionicons name="checkmark-done-circle" size={24} color="#FFA500" />
            </View>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Taken</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#F0F4FF" }]}>
              <Ionicons name="time" size={24} color="#4F46E5" />
            </View>
            <Text style={styles.statNumber}>
              {reminders.length > 0 
                ? reminders[0].formattedTime 
                : "--:--"}
            </Text>
            <Text style={styles.statLabel}>Next Dose</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionCard, styles.medicationCard]}
            onPress={() => router.push("/medications")}
          >
            <View style={styles.actionIcon}>
              <MaterialIcons name="add-alarm" size={28} color="#4ABA8C" />
            </View>
            <Text style={styles.actionTitle}>Add Medication</Text>
            <Text style={styles.actionDesc}>Set new reminders</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, styles.pharmacyCard]}
            onPress={() => router.push("/pharmacies")}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="location" size={28} color="#FF6B6B" />
            </View>
            <Text style={styles.actionTitle}>Find Pharmacy</Text>
            <Text style={styles.actionDesc}>Nearby availability</Text>
          </TouchableOpacity>
        </View>

        {/* Medication Reminders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Reminders</Text>
            {reminders.length > 0 && (
              <TouchableOpacity onPress={() => router.push("/medications")}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            )}
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4ABA8C" />
              <Text style={styles.loadingText}>Loading reminders...</Text>
            </View>
          ) : reminders.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <MaterialIcons name="notifications-off" size={48} color="#9CA3AF" />
              </View>
              <Text style={styles.emptyTitle}>No reminders for today</Text>
              <Text style={styles.emptySubtitle}>
                Add medications to receive scheduled reminders
              </Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => router.push("/medications")}
              >
                <Text style={styles.addButtonText}>Add Medication</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.remindersList}>
              {reminders.map((item, index) => (
                <TouchableOpacity
                  key={`${item.id}-${item.time}`}
                  style={[
                    styles.reminderCard,
                    index === 0 && styles.nextReminderCard
                  ]}
                  onPress={() =>
                    router.push({
                      pathname: "/edit-medication",
                      params: { id: item.id },
                    })
                  }
                >
                  <View style={styles.reminderLeft}>
                    <View style={styles.timeBadge}>
                      <Ionicons name="time-outline" size={16} color="#4ABA8C" />
                      <Text style={styles.reminderTime}>{item.formattedTime}</Text>
                    </View>
                    <Text style={styles.reminderName}>{item.name}</Text>
                  </View>
                  <View style={styles.reminderRight}>
                    {index === 0 && (
                      <View style={styles.nextBadge}>
                        <Text style={styles.nextBadgeText}>NEXT</Text>
                      </View>
                    )}
                    <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  scrollView: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
    marginTop: 30,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "500",
  },
  profileButton: {
    padding: 4,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  seeAll: {
    fontSize: 14,
    color: "#4ABA8C",
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    marginBottom: 30,
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  medicationCard: {
    borderTopWidth: 4,
    borderTopColor: "#4ABA8C",
  },
  pharmacyCard: {
    borderTopWidth: 4,
    borderTopColor: "#FF6B6B",
  },
  actionIcon: {
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  actionDesc: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
  section: {
    marginBottom: 40,
  },
  loadingContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6B7280",
  },
  emptyState: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#E5E7EB",
    borderStyle: "dashed",
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  addButton: {
    backgroundColor: "#4ABA8C",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  remindersList: {
    gap: 8,
  },
  reminderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  nextReminderCard: {
    backgroundColor: "#F0F9F5",
    borderWidth: 2,
    borderColor: "#4ABA8C",
  },
  reminderLeft: {
    flex: 1,
  },
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F7F1",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  reminderTime: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4ABA8C",
    marginLeft: 4,
  },
  reminderName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  reminderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  nextBadge: {
    backgroundColor: "#4ABA8C",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  nextBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
});