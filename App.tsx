import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation';
import { DiscoveryProvider, useDiscovery } from './src/state';
import { theme } from './src/theme';

function Gate() {
  const { ready } = useDiscovery();
  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={theme.moss} />
      </View>
    );
  }
  return <RootNavigator />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <DiscoveryProvider>
        <Gate />
        <StatusBar style="dark" />
      </DiscoveryProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.bg,
  },
});
