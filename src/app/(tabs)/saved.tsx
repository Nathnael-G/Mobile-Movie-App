import MovieCard from "@/components/MovieCard";
import SearchBar from "@/components/SearchBar";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Image, Text, View } from "react-native";

import { icons } from "../../../constants/icons";
import { images } from "../../../constants/images";
import { getSavedMovies } from "../../../services/appwrite";

const Saved = () => {
  const [movies, setMovies] = useState<MovieDetails[]>([]);
  const [savedLoading, setSavedLoading] = useState(true);
  const [savedError, setSavedError] = useState<string | null>(null);

  const fetchSavedMovies = useCallback(async () => {
    try {
      setSavedLoading(true);
      setSavedError(null);

      const result = await getSavedMovies();
      setMovies(result);
    } catch (error: any) {
      setSavedError(error.message || "Failed to load saved movies");
    } finally {
      setSavedLoading(false);
    }
  }, []);

  // Automatically refresh whenever this screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchSavedMovies();
    }, [fetchSavedMovies]),
  );

  return (
    <View className="flex-1 bg-primary">
      <Image source={images.bg} className="absolute z-0 w-full" />

      <View className="flex-1 px-5">
        <Image source={icons.logo} className="w-12 h-10 mx-auto mt-20 mb-5" />

        {savedLoading ? (
          <ActivityIndicator
            size="large"
            color="#0000ff"
            className="self-center mt-10"
          />
        ) : savedError ? (
          <Text className="text-red-500 mt-5">{savedError}</Text>
        ) : (
          <View className="flex-1 mt-5">
            <SearchBar
              onPress={() => router.push("/search")}
              placeholder="Search for a movie"
            />

            <Text className="mt-5 mb-3 text-lg font-bold text-white">
              Saved Movies
            </Text>

            <FlatList
              data={movies}
              renderItem={({ item }) => <MovieCard {...item} />}
              keyExtractor={(item) => item.id.toString()}
              numColumns={3}
              columnWrapperStyle={{
                justifyContent: "flex-start",
                gap: 20,
                paddingRight: 5,
                marginBottom: 10,
              }}
              ListEmptyComponent={
                <Text className="mt-10 text-center text-light-300">
                  No saved movies yet.
                </Text>
              }
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}
      </View>
    </View>
  );
};

export default Saved;
