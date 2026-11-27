import SearchBar from "@/components/SearchBar";
import { useRouter } from "expo-router";
import { Image, ScrollView, View } from "react-native";
import { icons } from "../../../constants/icons";
import { images } from "../../../constants/images";

export default function Index() {
  const router = useRouter();
  return (
    <View className="flex-1 bg-primary">
      <Image source={images.bg} className="absolute z-0 w-full" />
      <ScrollView
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ minHeight: "100%", paddingBottom: 10 }}
      >
        <Image source={icons.logo} className="w-12 h-10 mx-auto mt-20 mb-5" />
        <View className="flex-1 mt-5">
          <SearchBar
            onPress={() => {
              router.push("/search");
            }}
            placeholder="Search for a movie"
          />
        </View>
      </ScrollView>
    </View>
    // <View className="items-center justify-center flex-1">
    //   <Text className="text-5xl text-accent">Welcome to the app</Text>
    //   {/* <Link href="/onboarding" className="text-lg text-primary">
    //     Go to onboarding
    //   </Link>
    //   <Link href="/movie/Avengers" className="text-lg text-primary">
    //     Avengers
    //   </Link> */}
    // </View>
  );
}
