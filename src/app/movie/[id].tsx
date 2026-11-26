import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const MovieDetails = () => {
  const id = useLocalSearchParams().id;
  return (
    <View>
      <Text>{id}</Text>
    </View>
  );
};

export default MovieDetails;

const styles = StyleSheet.create({});
