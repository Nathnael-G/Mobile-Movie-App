import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { icons } from "../../../constants/icons";
import { fetchMovieDetails } from "../../../services/api";
import {
  isMovieSaved,
  removeSavedMovie,
  saveMovie,
} from "../../../services/appwrite";
import useFetch from "../../../services/useFetch";

interface MovieInfoProps {
  label: string;
  value?: string | number | null;
}

const MovieInfo = ({ label, value }: MovieInfoProps) => (
  <View className="flex-col items-start justify-center mt-5">
    <Text className="text-sm font-normal text-light-200">{label}</Text>
    <Text className="text-sm text-light-100 font-bold mt-2">
      {value || "N/A"}
    </Text>
  </View>
);

const MovieDetails = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: movie, loading, error } = useFetch(() => fetchMovieDetails(id));
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [checkingSaved, setCheckingSaved] = useState(true);

  // Check whether the movie is already saved
  useEffect(() => {
    let isMounted = true;

    const checkSaved = async () => {
      try {
        const result = await isMovieSaved(Number(id));

        if (isMounted) {
          setSaved(result);
        }
      } catch (error) {
        console.error("Error checking saved status:", error);
      } finally {
        if (isMounted) {
          setCheckingSaved(false);
        }
      }
    };

    checkSaved();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Toggle save and remove
  const handleSaveMovie = async () => {
    if (!movie || isSaving || checkingSaved) return;

    try {
      setIsSaving(true);

      if (saved) {
        await removeSavedMovie(movie.id);
        setSaved(false);
      } else {
        await saveMovie(movie);
        setSaved(true);
      }
    } catch (error) {
      console.error("Error updating saved movie:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading)
    return <Text className="mt-20 text-center text-white">Loading…</Text>;
  if (error)
    return (
      <Text className="px-4 mt-20 text-center text-red-500">
        {error.message}
      </Text>
    );
  if (!movie)
    return (
      <Text className="mt-20 text-center text-gray-500">
        No movie found for id: {id}
      </Text>
    );

  return (
    <View className="flex-1 bg-primary">
      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        <View>
          <Image
            source={{
              uri: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
            }}
            className="w-full h-[550px]"
            resizeMode="stretch"
          />
        </View>
        <View className="flex-col items-start justify-center px-5 mt-5">
          <View className="flex-row items-center justify-between w-full">
            <Text className="text-xl font-bold text-white">{movie.title}</Text>
            <TouchableOpacity
              onPress={handleSaveMovie}
              disabled={isSaving || checkingSaved}
              className={`rounded-full p-4 flex flex-row items-center justify-center border ${
                saved ? "border-yellow-500 bg-yellow-500/20" : "border-dark-100"
              }`}
            >
              <Image
                source={icons.save}
                className="size-5"
                tintColor={saved ? "#eab308" : "#ffffff"}
              />
            </TouchableOpacity>
          </View>
          <View className="flex-row items-center mt-2 gap-x-1">
            <Text className="text-sm text-light-200">
              {movie.release_date?.split("-")[0]}
            </Text>
            <Text className="text-sm text-light-200">•</Text>
            <Text className="text-sm text-light-200">{movie.runtime} min</Text>
          </View>
          <View className="flex-row items-center mt-2 bg-dark-100 rounded-md px-2 py-1 gap-x-1">
            <Image source={icons.star} className="Size-4" />
            <Text className="text-sm text-white font-bold">
              {Math.round(movie?.vote_average ?? 0)}/10
            </Text>
            <Text className="text-sm text-light-200">
              ({movie?.vote_count} votes)
            </Text>
          </View>
          <MovieInfo label="Overview" value={movie.overview} />
          <MovieInfo
            label="Genres"
            value={movie.genres.map((g) => g.name).join(" - ") || "N/A"}
          />
          <View className="flex-row flex justify-between w-1/2 mt-5">
            <MovieInfo
              label="Budget"
              value={`$${movie?.budget / 1_000_000} million`}
            />
            <MovieInfo
              label="Revenue"
              value={`$${Math.round(movie?.revenue / 1_000_000)} million`}
            />
          </View>
          <MovieInfo
            label="Production Companies"
            value={
              movie.production_companies
                .map((company) => company.name)
                .join(" - ") || "N/A"
            }
          />
        </View>
        {/* <View className="mt-4">
          <Text className="text-2xl font-bold text-white">{movie.title}</Text>
          <Text className="mt-2 text-sm font-medium text-light-300">
            {movie.release_date}
          </Text>
          <Text className="mt-4 text-base font-medium text-light-200">
            {movie.overview}
          </Text>
        </View> */}
      </ScrollView>
      <TouchableOpacity
        className="absolute bottom-5 left-0 right-0 bg-accent rounded-lg py-3.5 flex flex-row items-center justify-center mx-4 z-50"
        onPress={() => {
          router.back();
        }}
      >
        <Image
          source={icons.arrow}
          className="Size-5 mr-1 mt-0.5 rotate-180"
          tintColor={"#fff"}
        />
        <Text className="text-white font-semibold text-base">Go Back</Text>
      </TouchableOpacity>
    </View>
  );
};
export default MovieDetails;
