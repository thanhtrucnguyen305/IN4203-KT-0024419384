import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import BookingScreen from './screens/BookingScreen';
import DetailScreen from './screens/DetailScreen';
import HomeScreen from './screens/HomeScreen';
import { colors } from './theme';
import type { RootStackParamList } from './types';

const MSSV = '0024419384';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator
        // Kiểu thanh tiêu đề dùng chung cho mọi màn hình
        screenOptions={{
          headerStyle: { backgroundColor: colors.brandSoft },
          headerTintColor: colors.brandDark,
          headerTitleStyle: { fontWeight: '700', color: colors.ink },
          headerBackTitle: 'Quay lại',
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        {/* TODO 1: tiêu đề có MSSV */}
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: `Homestay - ${MSSV}` }} />
        {/* TODO 5: màn hình chi tiết */}
        <Stack.Screen name="Detail" component={DetailScreen} options={{ title: 'Chi tiết homestay' }} />
        {/* TODO 6: màn hình đặt phòng */}
        <Stack.Screen name="Booking" component={BookingScreen} options={{ title: 'Đặt phòng' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
