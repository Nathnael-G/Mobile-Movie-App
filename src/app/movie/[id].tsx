import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const details = () => {
  const id = useLocalSearchParams().id;
  return (
    <View>
      <Text>{id}</Text>
    </View>
  );
};

export default details;

const styles = StyleSheet.create({});
