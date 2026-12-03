import { Stack } from "expo-router";
import { StackScreen } from "expo-router/build/layouts/stack-utils/StackScreen.js";
import { StatusBar } from "react-native";
import "react-native-url-polyfill/auto";
import "./globals.css";

export default function RootLayout() {
  return (
    <>
      <StatusBar hidden />
      <Stack>
        <StackScreen name="(tabs)" options={{ headerShown: false }} />
        <StackScreen name="movie/[id]" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
