import { Image, Text, View } from "react-native";
import { icons } from "../../../constants/icons";

const Profile = () => {
  return (
    <View className="flex-1 px-10 bg-primary">
      <View className="flex flex-col flex-1 gap-5 items-center justify-center">
        <Image source={icons.person} className="Size-20" tintColor={"#fff"} />
        <Text className="text-base text-gray-500">Profile</Text>
        <Text className="text-sm text-light-200 mt-2">
          This is the profile page.
        </Text>
      </View>
    </View>
  );
};
export default Profile;
