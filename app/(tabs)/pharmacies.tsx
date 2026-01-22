import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Linking,
  StyleSheet,
  RefreshControl,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState, useCallback } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../../firebase/firebaseConfig";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";

type Pharmacy = {
  id: string;
  name: string;
  address: string;
  phone: string;
  isOpen: boolean;
  hours: string;
};

export default function PharmacyScreen() {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [filteredPharmacies, setFilteredPharmacies] = useState<Pharmacy[]>([]);
  const [searchText, setSearchText] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "pharmacies"), orderBy("name"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name || "",
        address: doc.data().address || "",
        phone: doc.data().phone || "",
        isOpen: doc.data().isOpen || false,
        hours: doc.data().hours || "9:00 AM - 9:00 PM",
      })) as Pharmacy[];

      setPharmacies(data);
      setFilteredPharmacies(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!searchText.trim()) {
      setFilteredPharmacies(pharmacies);
      return;
    }

    const filtered = pharmacies.filter(
      (p) =>
        p.name.toLowerCase().includes(searchText.toLowerCase()) ||
        p.address.toLowerCase().includes(searchText.toLowerCase())
    );

    setFilteredPharmacies(filtered);
  }, [searchText, pharmacies]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const callPharmacy = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const renderPharmacyCard = ({ item }: { item: Pharmacy }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.iconBox}>
          <MaterialIcons name="local-pharmacy" size={22} color="#4ABA8C" />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.address}>{item.address}</Text>
          <Text style={styles.hours}>{item.hours}</Text>

          <Text
            style={[
              styles.status,
              { color: item.isOpen ? "#16A34A" : "#DC2626" },
            ]}
          >
            {item.isOpen ? "Open Now" : "Closed"}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.callButton}
        onPress={() => callPharmacy(item.phone)}
      >
        <Ionicons name="call-outline" size={18} color="#4ABA8C" />
        <Text style={styles.callText}>Call Pharmacy</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ABA8C" />
        <Text style={styles.loadingText}>Loading pharmacies...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Find a Pharmacy</Text>
        <Text style={styles.subtitle}>Nearby pharmacies you can contact</Text>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#6B7280" />
          <TextInput
            placeholder="Search pharmacy..."
            value={searchText}
            onChangeText={setSearchText}
            style={styles.searchInput}
          />
        </View>
      </View>

      {/* List */}
      <FlatList
        data={filteredPharmacies}
        keyExtractor={(item) => item.id}
        renderItem={renderPharmacyCard}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No pharmacies found</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#6B7280",
  },
  header: {
    backgroundColor: "#FFFFFF",
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1F2937",
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 16,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FBFA",
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E3EDE8",
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    height: 44,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E3EDE8",
  },
  cardHeader: {
    flexDirection: "row",
    marginBottom: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#E8F7F1",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
  },
  address: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  hours: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  status: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "600",
  },
  callButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F9FBFA",
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E3EDE8",
  },
  callText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "600",
    color: "#4ABA8C",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 80,
    color: "#6B7280",
  },
});
