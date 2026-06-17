import { Tabs, Redirect } from 'expo-router';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { Home2Outlined, Car2Outlined, MapMarker1Outlined, User4Outlined } from '@lineiconshq/free-icons';
import { useAuth } from '../../src/contexts/AuthContext';
import { COLORS, FONT_SIZE } from '../../src/utils/constants';

const TAB_ICONS = {
  home: Home2Outlined,
  carpool: Car2Outlined,
  parking: MapMarker1Outlined,
  profile: User4Outlined,
};

function TabIcon({ iconKey, focused }: { iconKey: keyof typeof TAB_ICONS; focused: boolean }) {
  return (
    <Lineicons
      icon={TAB_ICONS[iconKey]}
      size={focused ? 24 : 22}
      color={focused ? COLORS.primary : COLORS.gray[400]}
    />
  );
}

export default function AppLayout() {
  const { session } = useAuth();
  if (!session) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray[400],
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: COLORS.gray[100],
          backgroundColor: COLORS.white,
          height: 80,
          paddingBottom: 16,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: FONT_SIZE.xs, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="dashboard/index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => <TabIcon iconKey="home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="carpool/index"
        options={{
          title: 'Carpool',
          tabBarIcon: ({ focused }) => <TabIcon iconKey="carpool" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="parking/index"
        options={{
          title: 'Parking',
          tabBarIcon: ({ focused }) => <TabIcon iconKey="parking" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile/index"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => <TabIcon iconKey="profile" focused={focused} />,
        }}
      />
      {/* Hidden screens — accessible by push, not tabs */}
      <Tabs.Screen name="carpool/create" options={{ href: null }} />
      <Tabs.Screen name="carpool/[id]" options={{ href: null }} />
      <Tabs.Screen name="carpool/my-trips" options={{ href: null }} />
      <Tabs.Screen name="parking/[zoneId]" options={{ href: null }} />
      <Tabs.Screen name="parking/my-reservations" options={{ href: null }} />
      <Tabs.Screen name="profile/cars" options={{ href: null }} />
      <Tabs.Screen name="profile/settings" options={{ href: null }} />
    </Tabs>
  );
}
