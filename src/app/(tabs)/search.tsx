import MovieCard from "@/components/MovieCard";
import SearchBar from "@/components/SearchBar";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Text, View } from "react-native";
import { icons } from "../../../constants/icons";
import { images } from "../../../constants/images";
import { fetchMovies } from "../../../services/api";
import { updateSearchCount } from "../../../services/appwrite";
import useFetch from "../../../services/useFetch";

const Search = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const {
    data: movies,
    loading,
    error,
    refetch: loadMovies,
    reset,
  } = useFetch(
    () =>
      fetchMovies({
        query: searchQuery,
      }),
    false,
  );
  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (searchQuery.trim()) {
        const results = await loadMovies();
        if (results) {
          await updateSearchCount(searchQuery, results);
        }
      } else {
        reset();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  return (
    <View className="flex-1 bg-primary">
      <Image
        source={images.bg}
        className="absolute z-0 flex-1 w-full"
        resizeMode="cover"
      />
      <View className="flex-1 mt-5">
        <FlatList
          data={movies}
          renderItem={({ item }) => <MovieCard {...item} />}
          keyExtractor={(item) => item.id.toString()}
          numColumns={3}
          className="px-5"
          columnWrapperStyle={{
            justifyContent: "center",
            gap: 16,
            marginVertical: 16,
          }}
          contentContainerStyle={{ paddingBottom: 100 }}
          ListHeaderComponent={
            <>
              <View className="flex-row items-center justify-center w-full mt-20">
                <Image source={icons.logo} className="w-12 h-10" />
              </View>

              <View className="my-5">
                <SearchBar
                  placeholder="Search movies..."
                  value={searchQuery}
                  onChangeText={(text: string) => setSearchQuery(text)}
                />
              </View>
              {loading && <ActivityIndicator size="large" color="#0000ff" />}
              {error && (
                <Text className="px-5 my-3 text-red-500">{error.message}</Text>
              )}
              {!loading &&
                !error &&
                searchQuery.trim() &&
                movies?.length > 0 && (
                  <Text className="text-xl font-bold text-white">
                    Search Results for{" "}
                    <Text className="text-accent">{searchQuery}</Text>
                  </Text>
                )}
            </>
          }
          ListEmptyComponent={
            !loading && !error ? (
              <View className="items-center justify-center px-5 mt-8">
                <Image
                  source={images.emptySearch}
                  className="w-64 h-64 mb-4"
                  resizeMode="contain"
                />
                <Text className="text-lg font-semibold text-center text-white">
                  {searchQuery.trim()
                    ? `No movies found for "${searchQuery.trim()}"`
                    : "Search for a movie"}
                </Text>
                <Text className="mt-1 text-sm text-center text-gray-400">
                  {searchQuery.trim()
                    ? "Try checking the spelling or searching for another title."
                    : "Find your next favorite film."}
                </Text>
              </View>
            ) : null
          }
        />
      </View>
    </View>
  );
};

export default Search;
