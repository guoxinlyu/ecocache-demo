import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { parseSiteId } from '../data/sites';
import { RootStackParamList, TabParamList } from '../navigation';
import { useDiscovery } from '../state';
import { theme } from '../theme';

type ScanNav = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Scan'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function ScanScreen() {
  const navigation = useNavigation<ScanNav>();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { capture } = useDiscovery();
  const [permission, requestPermission] = useCameraPermissions();
  const [message, setMessage] = useState('把发现点二维码放进框内。演示码也可以在电脑上打开 qrcodes/preview.html。');
  const [manual, setManual] = useState('');
  const cooling = useRef(false);

  const accept = async (raw: string) => {
    if (cooling.current) {
      return;
    }
    const siteId = parseSiteId(raw);
    if (!siteId) {
      cooling.current = true;
      setMessage('这不是 EcoCache 发现点。编码形如 ECOCACHE:spoonbill。');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
      setTimeout(() => {
        cooling.current = false;
      }, 1200);
      return;
    }
    cooling.current = true;
    await capture(siteId, 'qr');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    navigation.navigate('Creature', { siteId, justCaptured: true });
    setTimeout(() => {
      cooling.current = false;
    }, 1500);
  };

  if (!permission) {
    return <View style={styles.screen} />;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.screen, styles.centered, { paddingTop: insets.top }]}>
        <Text style={styles.title}>扫描二维码</Text>
        <Text style={styles.body}>相机只用来识别发现点上的 EcoCache 二维码，不会保存照片。</Text>
        <Pressable style={styles.primary} onPress={requestPermission}>
          <Text style={styles.primaryText}>允许使用相机</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {focused ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => {
            accept(data).catch(() => setMessage('识别失败，请再试一次。'));
          }}
        />
      ) : null}
      <View pointerEvents="box-none" style={[styles.mask, { paddingTop: insets.top + 18 }]}>
        <Text style={styles.overlayTitle}>扫描发现点</Text>
        <View style={styles.frame} />
        <Text style={styles.overlayBody}>{message}</Text>
      </View>
      <View style={[styles.manualBox, { bottom: insets.bottom + 12 }]}>
        <Text style={styles.manualLabel}>没有第二块屏幕时，可以输入编码</Text>
        <View style={styles.manualRow}>
          <TextInput
            value={manual}
            onChangeText={setManual}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="ECOCACHE:spoonbill"
            placeholderTextColor="#8A8175"
            style={styles.input}
          />
          <Pressable style={styles.primary} onPress={() => accept(manual)}>
            <Text style={styles.primaryText}>确认</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#111' },
  centered: { backgroundColor: theme.bg, padding: 24, justifyContent: 'center', gap: 12 },
  title: { fontSize: 28, fontWeight: '700', color: theme.ink },
  body: { color: theme.muted, lineHeight: 22, fontSize: 16 },
  mask: { flex: 1, alignItems: 'center', paddingHorizontal: 24 },
  overlayTitle: { color: '#fff', fontSize: 22, fontWeight: '700' },
  frame: {
    marginTop: 36,
    width: 240,
    height: 240,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#F4E7C8',
    backgroundColor: 'transparent',
  },
  overlayBody: {
    marginTop: 24,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
    overflow: 'hidden',
    borderRadius: 12,
    padding: 12,
  },
  manualBox: {
    position: 'absolute',
    left: 12,
    right: 12,
    backgroundColor: theme.cream,
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  manualLabel: { color: theme.muted, fontSize: 12 },
  manualRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.line,
    paddingHorizontal: 12,
    color: theme.ink,
    backgroundColor: '#fff',
  },
  primary: {
    backgroundColor: theme.moss,
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '700' },
});
