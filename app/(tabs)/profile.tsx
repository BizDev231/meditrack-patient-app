import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, StatusBar, TextInput, Alert, Modal } from "react-native";
import { useEffect, useState } from "react";
import { auth, db } from "../../firebase/firebaseConfig";
import { doc, getDoc, collection, getDocs, updateDoc } from "firebase/firestore";
import { signOut, EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

type UserProfile = {
  fullName: string;
  email: string;
  role: string;
  phone?: string;
  joinedDate?: string;
};

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [medicationsCount, setMedicationsCount] = useState(0);
  const [pharmaciesCount, setPharmaciesCount] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<UserProfile | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // Password change modal states
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const user = auth.currentUser;
      if (!user) {
        router.replace("/login");
        return;
      }

      // --- Profile ---
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const data = userSnap.data();
        setProfile({
          fullName: data.fullName || user.displayName || "User",
          email: data.email || user.email || "No email",
          role: data.role || "Patient",
          phone: data.phone || "",
          joinedDate:
            data.createdAt?.toDate?.().toLocaleDateString("en-US", { year: "numeric", month: "long" }) || "Recently",
        });
        setEditedProfile({
          fullName: data.fullName || user.displayName || "User",
          email: data.email || user.email || "No email",
          role: data.role || "Patient",
          phone: data.phone || "",
          joinedDate:
            data.createdAt?.toDate?.().toLocaleDateString("en-US", { year: "numeric", month: "long" }) || "Recently",
        });
      } else {
        setProfile({
          fullName: user.displayName || "User",
          email: user.email || "No email",
          role: "Patient",
          phone: "",
          joinedDate: "Recently",
        });
        setEditedProfile({
          fullName: user.displayName || "User",
          email: user.email || "No email",
          role: "Patient",
          phone: "",
          joinedDate: "Recently",
        });
      }

      // --- Medications count (subcollection) ---
      const medsSnap = await getDocs(collection(db, "users", user.uid, "medications"));
      setMedicationsCount(medsSnap.size);

      // --- Pharmacies count (top-level, filtered by userId if needed) ---
      const pharmSnap = await getDocs(collection(db, "pharmacies"));
      setPharmaciesCount(pharmSnap.size);

      setLoading(false);
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/login");
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to original profile data
    if (profile) {
      setEditedProfile({ ...profile });
    }
  };

  const handleSave = async () => {
    if (!editedProfile || !profile) return;

    // Validate required fields
    if (!editedProfile.fullName.trim()) {
      Alert.alert("Validation Error", "Full name is required");
      return;
    }

    setIsSaving(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        router.replace("/login");
        return;
      }

      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        fullName: editedProfile.fullName,
        phone: editedProfile.phone || "",
      });

      // Update local state
      setProfile({ ...editedProfile });
      Alert.alert("Success", "Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill in all password fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    setChangingPassword(true);
    try {
      const user = auth.currentUser;
      if (!user || !user.email) {
        Alert.alert("Error", "User not found");
        return;
      }

      // Re-authenticate user before changing password
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      
      // Update password
      await updatePassword(user, newPassword);
      
      Alert.alert("Success", "Password changed successfully!");
      setShowPasswordModal(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      console.error("Error changing password:", error);
      
      let errorMessage = "Failed to change password. Please try again.";
      if (error.code === 'auth/wrong-password') {
        errorMessage = "Current password is incorrect";
      } else if (error.code === 'auth/requires-recent-login') {
        errorMessage = "Please log out and log in again to change your password";
      } else if (error.code === 'auth/weak-password') {
        errorMessage = "Password is too weak. Please choose a stronger password";
      }
      
      Alert.alert("Error", errorMessage);
    } finally {
      setChangingPassword(false);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <ActivityIndicator size="large" color="#4ABA8C" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4ABA8C" />

      {/* Password Change Modal */}
      <Modal
        visible={showPasswordModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Password</Text>
              <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <TextInput
                style={styles.modalInput}
                placeholder="Current Password"
                secureTextEntry
                value={currentPassword}
                onChangeText={setCurrentPassword}
                autoCapitalize="none"
              />
              
              <TextInput
                style={styles.modalInput}
                placeholder="New Password (min. 6 characters)"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
                autoCapitalize="none"
              />
              
              <TextInput
                style={styles.modalInput}
                placeholder="Confirm New Password"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                autoCapitalize="none"
              />

              <View style={styles.modalNote}>
                <Ionicons name="information-circle-outline" size={16} color="#6B7280" />
                <Text style={styles.modalNoteText}>Password must be at least 6 characters long</Text>
              </View>
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => setShowPasswordModal(false)}
                disabled={changingPassword}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalSaveButton, changingPassword && styles.modalSaveButtonDisabled]}
                onPress={handleChangePassword}
                disabled={changingPassword}
              >
                {changingPassword ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSaveButtonText}>Change Password</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(profile?.fullName || "")}</Text>
            </View>
            <View style={styles.userStatus}>
              <View style={styles.statusDot} />
            </View>
          </View>

          <Text style={styles.userName}>{profile?.fullName}</Text>
          <Text style={styles.userEmail}>{profile?.email}</Text>

          <View style={styles.userBadge}>
            <Text style={styles.userBadgeText}>{profile?.role}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Details */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="person-circle-outline" size={24} color="#4ABA8C" />
            <Text style={styles.cardTitle}>Profile Details</Text>
            {!isEditing ? (
              <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
                <Ionicons name="create-outline" size={20} color="#4ABA8C" />
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.editActions}>
                <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.saveButton} 
                  onPress={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.saveButtonText}>Save</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.detailsGrid}>
            {/* Full Name - Editable */}
            <View style={styles.detailItem}>
              <View style={styles.detailIconContainer}>
                <Ionicons name="person-outline" size={18} color="#4ABA8C" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Full Name</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={editedProfile?.fullName || ""}
                    onChangeText={(text) => setEditedProfile(prev => prev ? { ...prev, fullName: text } : null)}
                    placeholder="Enter your full name"
                  />
                ) : (
                  <Text style={styles.detailValue}>{profile?.fullName}</Text>
                )}
              </View>
            </View>

            {/* Email - Not Editable */}
            <View style={styles.detailItem}>
              <View style={styles.detailIconContainer}>
                <Ionicons name="mail-outline" size={18} color="#4ABA8C" />
              </View>
              <View>
                <Text style={styles.detailLabel}>Email Address</Text>
                <Text style={styles.detailValue}>{profile?.email}</Text>
                <Text style={styles.nonEditableText}>(Cannot be changed)</Text>
              </View>
            </View>

            {/* Phone - Editable */}
            <View style={styles.detailItem}>
              <View style={styles.detailIconContainer}>
                <Ionicons name="call-outline" size={18} color="#4ABA8C" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Phone Number</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={editedProfile?.phone || ""}
                    onChangeText={(text) => setEditedProfile(prev => prev ? { ...prev, phone: text } : null)}
                    placeholder="Enter your phone number"
                    keyboardType="phone-pad"
                  />
                ) : (
                  <Text style={styles.detailValue}>{profile?.phone || "Not provided"}</Text>
                )}
              </View>
            </View>

            {/* Account Type - Not Editable */}
            <View style={styles.detailItem}>
              <View style={styles.detailIconContainer}>
                <Ionicons name="shield-checkmark-outline" size={18} color="#4ABA8C" />
              </View>
              <View>
                <Text style={styles.detailLabel}>Account Type</Text>
                <Text style={styles.detailValue}>{profile?.role}</Text>
              </View>
            </View>

            {/* Joined Date - Not Editable */}
            <View style={styles.detailItem}>
              <View style={styles.detailIconContainer}>
                <Ionicons name="calendar-outline" size={18} color="#4ABA8C" />
              </View>
              <View>
                <Text style={styles.detailLabel}>Member Since</Text>
                <Text style={styles.detailValue}>{profile?.joinedDate}</Text>
              </View>
            </View>
          </View>

          {isEditing && (
            <View style={styles.editNote}>
              <Ionicons name="information-circle-outline" size={16} color="#6B7280" />
              <Text style={styles.editNoteText}>Only name and phone can be edited</Text>
            </View>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#EFF6FF" }]}>
              <Ionicons name="document-text" size={22} color="#3B82F6" />
            </View>
            <Text style={styles.statValue}>{medicationsCount}</Text>
            <Text style={styles.statLabel}>Medications</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#F5F3FF" }]}>
              <Ionicons name="medkit" size={22} color="#8B5CF6" />
            </View>
            <Text style={styles.statValue}>{pharmaciesCount}</Text>
            <Text style={styles.statLabel}>Pharmacies</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsCard}>
          <Text style={styles.actionsTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={isEditing ? handleSave : handleEdit}
              disabled={isSaving}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#E8F7F1" }]}>
                <Ionicons 
                  name={isEditing ? "save-outline" : "create-outline"} 
                  size={22} 
                  color="#4ABA8C" 
                />
              </View>
              <Text style={styles.actionText}>
                {isEditing ? "Save Profile" : "Edit Profile"}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={() => setShowPasswordModal(true)}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#FEF3C7" }]}>
                <Ionicons name="key-outline" size={22} color="#D97706" />
              </View>
              <Text style={styles.actionText}>Change Password</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity 
          style={[styles.logoutBtn, isEditing && styles.logoutBtnDisabled]} 
          onPress={handleLogout}
          disabled={isEditing}
        >
          <View style={styles.logoutIconContainer}>
            <Ionicons name="log-out-outline" size={22} color="#DC2626" />
          </View>
          <Text style={styles.logoutText}>
            {isEditing ? "Logout disabled while editing" : "Log Out"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// === Updated styles ===
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#FFFFFF" },
  loadingText: { marginTop: 16, fontSize: 16, color: "#6B7280", fontWeight: "500" },
  header: { backgroundColor: "#4ABA8C", paddingTop: 60, paddingBottom: 40, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 8 },
  headerContent: { alignItems: "center", paddingHorizontal: 24 },
  avatarContainer: { position: "relative", marginBottom: 16 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", borderWidth: 4, borderColor: "rgba(255, 255, 255, 0.2)", shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 10 },
  avatarText: { fontSize: 36, fontWeight: "700", color: "#4ABA8C" },
  userStatus: { position: "absolute", bottom: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#4ABA8C" },
  statusDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#3AA57A" },
  userName: { fontSize: 24, fontWeight: "700", color: "#FFFFFF", marginBottom: 6, textAlign: "center" },
  userEmail: { fontSize: 16, color: "rgba(255, 255, 255, 0.9)", marginBottom: 16, textAlign: "center" },
  userBadge: { backgroundColor: "rgba(255, 255, 255, 0.2)", paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: "rgba(255, 255, 255, 0.3)" },
  userBadgeText: { fontSize: 14, fontWeight: "600", color: "#FFFFFF" },
  content: { flex: 1, marginTop: -24 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 24, marginTop: 24, borderWidth: 1, borderColor: "#E3EDE8", shadowColor: "#0F172A", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 5 },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 20, justifyContent: "space-between" },
  cardTitle: { fontSize: 18, fontWeight: "700", color: "#1F2937", marginLeft: 12, flex: 1 },
  editButton: { flexDirection: "row", alignItems: "center", backgroundColor: "#F0F9F5", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: "#4ABA8C" },
  editButtonText: { fontSize: 14, fontWeight: "600", color: "#4ABA8C", marginLeft: 6 },
  editActions: { flexDirection: "row", alignItems: "center", gap: 12 },
  cancelButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: "#DC2626" },
  cancelButtonText: { fontSize: 14, fontWeight: "600", color: "#DC2626" },
  saveButton: { backgroundColor: "#4ABA8C", paddingHorizontal: 20, paddingVertical: 8, borderRadius: 12, minWidth: 80, alignItems: "center" },
  saveButtonText: { fontSize: 14, fontWeight: "600", color: "#FFFFFF" },
  detailsGrid: { gap: 20 },
  detailItem: { flexDirection: "row", alignItems: "flex-start" },
  detailIconContainer: { width: 44, height: 44, borderRadius: 12, backgroundColor: "#F5FFFB", alignItems: "center", justifyContent: "center", marginRight: 16, marginTop: 4 },
  detailContent: { flex: 1 },
  detailLabel: { fontSize: 13, color: "#6B7280", marginBottom: 4, fontWeight: "500" },
  detailValue: { fontSize: 16, fontWeight: "600", color: "#1F2937" },
  nonEditableText: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
  input: { 
    fontSize: 16, 
    fontWeight: "600", 
    color: "#1F2937", 
    backgroundColor: "#F9FAFB", 
    borderWidth: 1, 
    borderColor: "#D1D5DB", 
    borderRadius: 8, 
    paddingHorizontal: 12, 
    paddingVertical: 8,
    marginTop: 2
  },
  editNote: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginTop: 20, 
    padding: 12, 
    backgroundColor: "#F9FAFB", 
    borderRadius: 8,
    gap: 8
  },
  editNoteText: { fontSize: 13, color: "#6B7280" },
  statsContainer: { flexDirection: "row", justifyContent: "space-between", marginTop: 24, marginBottom: 24 },
  statCard: { flex: 1, alignItems: "center", backgroundColor: "#FFFFFF", padding: 16, borderRadius: 16, marginHorizontal: 4, borderWidth: 1, borderColor: "#E3EDE8", shadowColor: "#0F172A", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  statIcon: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  statValue: { fontSize: 20, fontWeight: "700", color: "#1F2937", marginBottom: 4 },
  statLabel: { fontSize: 12, color: "#6B7280", textAlign: "center" },
  actionsCard: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 24, marginBottom: 24, borderWidth: 1, borderColor: "#E3EDE8", shadowColor: "#0F172A", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 5 },
  actionsTitle: { fontSize: 18, fontWeight: "700", color: "#1F2937", marginBottom: 20 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -8 },
  actionButton: { width: "50%", alignItems: "center", padding: 8, marginBottom: 16 },
  actionIcon: { width: 56, height: 56, borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  actionText: { fontSize: 13, fontWeight: "600", color: "#1F2937", textAlign: "center" },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#FEF2F2", paddingVertical: 18, borderRadius: 16, borderWidth: 1, borderColor: "#FEE2E2", marginBottom: 24, shadowColor: "#DC2626", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  logoutBtnDisabled: { backgroundColor: "#F3F4F6", borderColor: "#E5E7EB" },
  logoutIconContainer: { marginRight: 12 },
  logoutText: { fontSize: 16, fontWeight: "600", color: "#DC2626" },
  footer: { alignItems: "center", paddingTop: 16, borderTopWidth: 1, borderTopColor: "#F1F5F9" },
  footerText: { fontSize: 14, fontWeight: "600", color: "#4ABA8C", marginBottom: 4 },
  copyrightText: { fontSize: 12, color: "#9CA3AF" },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    width: "100%",
    maxWidth: 400,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
  },
  modalBody: {
    gap: 16,
    marginBottom: 24,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: "#F9FAFB",
  },
  modalNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
  },
  modalNoteText: {
    fontSize: 13,
    color: "#6B7280",
    flex: 1,
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  modalCancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  modalCancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
  },
  modalSaveButton: {
    backgroundColor: "#D97706",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 120,
    alignItems: "center",
  },
  modalSaveButtonDisabled: {
    backgroundColor: "#F3F4F6",
  },
  modalSaveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});