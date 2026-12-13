import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { CollectionScreen } from './screens/CollectionScreen';
import { CreatureScreen } from './screens/CreatureScreen';
import { MapScreen } from './screens/MapScreen';
import { ScanScreen } from './screens/ScanScreen';
import { theme } from './theme';

export type RootStackParamList = {
  Main: undefined;
  Creature: { siteId: string; justCaptured?: boolean };
};

export type TabParamList = {
  Map: undefined;
  Scan: undefined;
  Collection: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function tabIcon(glyph: string) {
  return function TabIcon() {
    return <Text style={{ fontSize: 18 }}>{glyph}</Text>;
  };
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.mossDark,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: {
          backgroundColor: theme.cream,
          borderTopColor: theme.line,
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{ title: '地图', tabBarIcon: tabIcon('📍') }}
      />
      <Tab.Screen
        name="Scan"
        component={ScanScreen}
        options={{ title: '扫码', tabBarIcon: tabIcon('▣') }}
      />
      <Tab.Screen
        name="Collection"
        component={CollectionScreen}
        options={{ title: '图鉴', tabBarIcon: tabIcon('📖') }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.bg },
          headerTintColor: theme.ink,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.bg },
        }}
      >
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="Creature" component={CreatureScreen} options={{ title: '生物伙伴' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
