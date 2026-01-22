import { useEffect } from "react";
import { Stack } from "expo-router";
import { AuthProvider } from "../context/AuthContext";
// import { setupNotifications } from "../utils/notifications";

export default function RootLayout() {
  // 🔔 Setup notifications once when the app loads
  // useEffect(() => {
  //   setupNotifications();
  // }, []);

  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Core screens */}
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />

        {/* Tab navigator */}
        <Stack.Screen name="(tabs)" />
      </Stack>
    </AuthProvider>
  );
}
