import { View, Text } from "react-native";
import { useEffect } from "react";
import { useRouter, useRootNavigationState } from "expo-router";

export default function SplashScreen() {
  const router = useRouter();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    if (!navigationState?.key) return; 

    const timer = setTimeout(() => {
      router.replace("/login");
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigationState]);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>MediTrack</Text>
      <Text>Smart Healthcare Management App</Text>
    </View>
  );
}
