import { Image, TextInput, View } from "react-native";
import { icons } from "../../constants/icons";

interface Props {
  onPress?: () => void;
  placeholder: string;
  value?: string;
  onChangeText?: (text: string) => void;
}

const SearchBar = ({ onPress, placeholder, value, onChangeText }: Props) => {
  return (
    <View className="flex-row items-center px-5 py-4 rounded-full bg-dark-200">
      <Image
        source={icons.search}
        className="size-5"
        resizeMode="contain"
        tintColor={"#ab8bff"}
      />
      <TextInput
        onPress={onPress}
        placeholder={placeholder}
        value={value}
        placeholderTextColor={"#ab8bff"}
        className="flex-1 ml-2 text-white"
        onChangeText={onChangeText}
      />
    </View>
  );
};

export default SearchBar;
