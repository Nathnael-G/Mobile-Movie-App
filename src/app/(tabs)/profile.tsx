import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { icons } from "../../../constants/icons";
import { images } from "../../../constants/images";

import {
  clearSearchHistory,
  clearSelectedSearches,
  getRecentSearches,
  getSavedMovies,
} from "../../../services/appwrite";

const Profile = () => {
  const [savedMovies, setSavedMovies] = useState<any[]>([]);
  const [recentSearches, setRecentSearches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      const [saved, recent] = await Promise.all([
        getSavedMovies(),
        getRecentSearches(),
      ]);

      setSavedMovies(saved);
      setRecentSearches(recent);
    } catch (error) {
      console.error("Profile loading error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleClearHistory = () => {
    Alert.alert(
      "Clear search history",
      "Are you sure you want to remove all your recent searches?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear all",
          style: "destructive",
          onPress: async () => {
            try {
              await clearSearchHistory();
              setRecentSearches([]);
            } catch {
              Alert.alert("Error", "Could not clear search history.");
            }
          },
        },
      ],
    );
  };
  const toggleSearchSelection = (id: string) => {
    setSelectedSearches((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleClearSelected = () => {
    if (selectedSearches.length === 0) return;

    Alert.alert(
      "Clear selected searches",
      `Are you sure you want to remove ${selectedSearches.length} selected searches?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear selected",
          style: "destructive",
          onPress: async () => {
            try {
              await clearSelectedSearches(selectedSearches);

              setRecentSearches((prev) =>
                prev.filter((item) => !selectedSearches.includes(item.$id)),
              );

              setSelectedSearches([]);
              setSelectionMode(false);
            } catch {
              Alert.alert("Error", "Could not delete selected searches.");
            }
          },
        },
      ],
    );
  };
  const [selectedSearches, setSelectedSearches] = useState<string[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  return (
    <View className="flex-1 bg-primary">
      {/* Same background as Home */}
      <Image
        source={images.bg}
        className="absolute z-0 w-full"
        resizeMode="cover"
      />

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#AB8BFF" />
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-5"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            minHeight: "100%",
            paddingBottom: 120,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              tintColor="#AB8BFF"
              onRefresh={() => {
                setRefreshing(true);
                loadProfile();
              }}
            />
          }
        >
          {/* Header */}
          <View className="mt-20 mb-8">
            <Text className="text-3xl font-bold text-white">My Profile</Text>
            <Text className="text-gray-400 text-sm mt-2">
              Your personal movie collection
            </Text>
          </View>

          {/* User Information */}
          <View className="flex-row items-center mb-10">
            <View className="w-20 h-20 rounded-full bg-dark-100 border border-white/10 items-center justify-center">
              <Image
                source={images.profile}
                className="w-20 h-20 rounded-full"
                resizeMode="cover"
              />
            </View>

            <View className="ml-5 flex-1">
              <Text className="text-white text-xl font-bold">
                Movie Enthusiast
              </Text>
              <Text className="text-gray-400 text-sm mt-1">
                Discover your next favorite movie.
              </Text>
            </View>
          </View>

          {/* Statistics */}
          <View className="flex-row gap-4 mb-10">
            <View className="flex-1 bg-dark-100/90 rounded-2xl p-5 border border-white/5">
              <Text className="text-gray-400 text-xs font-medium">
                SAVED MOVIES
              </Text>

              <Text className="text-white text-3xl font-bold mt-3">
                {savedMovies.length}
              </Text>

              <Text className="text-gray-500 text-xs mt-1">
                Movies in collection
              </Text>
            </View>

            <View className="flex-1 bg-dark-100/90 rounded-2xl p-5 border border-white/5">
              <Text className="text-gray-400 text-xs font-medium">
                SEARCH HISTORY
              </Text>

              <Text className="text-white text-3xl font-bold mt-3">
                {recentSearches.length}
              </Text>

              <Text className="text-gray-500 text-xs mt-1">
                Unique searches
              </Text>
            </View>
          </View>

          {/* Recent Searches */}
          <View className="mb-10">
            <View className="flex-row justify-between items-center mb-5">
              <View>
                <Text className="text-white text-xl font-bold">
                  Recent Searches
                </Text>
                <Text className="text-gray-400 text-xs mt-1">
                  {selectionMode
                    ? `${selectedSearches.length} movies selected`
                    : "Your most explored movies"}
                </Text>
              </View>

              {recentSearches.length > 0 && (
                <View className="flex-row items-center gap-3">
                  {selectionMode && (
                    <TouchableOpacity
                      onPress={() => {
                        setSelectionMode(false);
                        setSelectedSearches([]);
                      }}
                    >
                      <Text className="text-gray-400 text-sm">Cancel</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    onPress={() => {
                      if (selectionMode && selectedSearches.length > 0) {
                        handleClearSelected();
                      } else if (!selectionMode) {
                        handleClearHistory();
                      }
                    }}
                  >
                    <Text className="text-accent text-sm font-semibold">
                      {selectionMode
                        ? `Clear selected (${selectedSearches.length})`
                        : "Clear all"}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {recentSearches.length === 0 ? (
              <View className="bg-dark-100/80 rounded-2xl p-6 items-center">
                <Text className="text-gray-400 text-sm">
                  No recent searches yet.
                </Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 16 }}
              >
                {[...recentSearches]
                  .sort((a, b) => Number(b.count) - Number(a.count))
                  .slice(0, 5)
                  .map((item) => {
                    const isSelected = selectedSearches.includes(item.$id);

                    return (
                      <TouchableOpacity
                        key={item.$id}
                        activeOpacity={0.8}
                        onLongPress={() => {
                          if (!selectionMode) {
                            setSelectionMode(true);
                            setSelectedSearches([item.$id]);
                          } else {
                            toggleSearchSelection(item.$id);
                          }
                        }}
                        onPress={() => {
                          if (selectionMode) {
                            toggleSearchSelection(item.$id);
                          }
                        }}
                        delayLongPress={400}
                        className="w-32"
                      >
                        <View className="relative">
                          <Image
                            source={
                              item.poster_url
                                ? { uri: item.poster_url }
                                : icons.person
                            }
                            className="w-32 h-44 rounded-xl bg-dark-100"
                            resizeMode="cover"
                          />

                          {isSelected && (
                            <View className="absolute inset-0 bg-accent/25 border-2 border-accent rounded-xl items-center justify-center">
                              <View className="w-8 h-8 rounded-full bg-accent items-center justify-center">
                                <Text className="text-white font-bold text-lg">
                                  ✓
                                </Text>
                              </View>
                            </View>
                          )}
                        </View>

                        <Text
                          className="text-white text-sm font-semibold mt-2"
                          numberOfLines={2}
                        >
                          {item.title || item.searchTerm}
                        </Text>

                        <Text className="text-gray-400 text-xs mt-1">
                          Searched {item.count} times
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
              </ScrollView>
            )}
          </View>

          {/* Saved Movies */}
          <View className="mb-10">
            <View className="flex-row justify-between items-center mb-5">
              <View>
                <Text className="text-white text-xl font-bold">
                  Saved Movies
                </Text>
                <Text className="text-gray-400 text-xs mt-1">
                  Your personal watchlist
                </Text>
              </View>

              <Text className="text-accent text-sm font-semibold">
                {savedMovies.length} Movies
              </Text>
            </View>

            {savedMovies.length === 0 ? (
              <View className="bg-dark-100/80 rounded-2xl p-6 items-center">
                <Text className="text-gray-400 text-sm">
                  You haven't saved any movies yet.
                </Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 16 }}
              >
                {savedMovies.map((movie) => (
                  <View key={movie.id} className="w-32">
                    <Image
                      source={
                        movie.poster_path
                          ? {
                              uri: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
                            }
                          : icons.person
                      }
                      className="w-32 h-44 rounded-xl bg-dark-100"
                      resizeMode="cover"
                    />

                    <Text
                      className="text-white text-sm font-semibold mt-2"
                      numberOfLines={2}
                    >
                      {movie.title}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          {/* Footer */}
          <View className="border-t border-white/10 pt-6 items-center">
            <Image
              source={icons.logo}
              className="w-10 h-8 mb-3"
              resizeMode="contain"
            />

            <Text className="text-gray-500 text-xs">
              Made for movie lovers.
            </Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default Profile;
