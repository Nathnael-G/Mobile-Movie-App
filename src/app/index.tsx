import { Link } from "expo-router";
import { Text, View } from "react-native";

export default function Index() {
  return (
    <View className="items-center justify-center flex-1">
      <Text className="text-5xl font-semibold text-accent">
        Welcome to the app
      </Text>
      <Link href="/onboarding" className="text-lg text-primary">
        Go to onboarding
      </Link>
      <Link href="/movie/Avengers" className="text-lg text-primary">
        Avengers
      </Link>
    </View>
  );
}
