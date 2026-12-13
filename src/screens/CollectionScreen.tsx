import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SITES } from '../data/sites';
import { RootStackParamList, TabParamList } from '../navigation';
import { useDiscovery } from '../state';
import { theme } from '../theme';

type CollectionNav = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Collection'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const RIVALS = [
  { name: '队友 A', points: 120 },
  { name: '队友 B', points: 70 },
];

export function CollectionScreen() {
  const navigation = useNavigation<CollectionNav>();
  const insets = useSafeAreaInsets();
  const { progress, totalPoints, capturedCount, resetDemo } = useDiscovery();
  const board = [...RIVALS, { name: '我', points: totalPoints }].sort((a, b) => b.points - a.points);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}
    >
      <Text style={styles.kicker}>发现记录</Text>
      <Text style={styles.title}>图鉴</Text>
      <Text style={styles.lead}>
        已收集 {capturedCount} / {SITES.length} · 当前 {totalPoints} 分。答对生物小测额外 +10 分。
      </Text>

      <View style={styles.board}>
        <Text style={styles.section}>排行榜</Text>
        {board.map((row, index) => (
          <View key={row.name} style={styles.boardRow}>
            <Text style={styles.rank}>{index + 1}</Text>
            <Text style={[styles.boardName, row.name === '我' && styles.me]}>{row.name}</Text>
            <Text style={styles.boardPoints}>{row.points}</Text>
          </View>
        ))}
      </View>

      {SITES.map((site) => {
        const discovery = progress.discoveries[site.id];
        return (
          <Pressable
            key={site.id}
            style={[styles.card, !discovery && styles.locked]}
            onPress={() => {
              if (discovery) {
                navigation.navigate('Creature', { siteId: site.id });
              }
            }}
          >
            <Text style={styles.emoji}>{discovery ? site.creature.emoji : '？'}</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{discovery ? site.creature.name : '尚未发现'}</Text>
              <Text style={styles.cardMeta}>
                {site.name}
                {discovery
                  ? ` · ${discovery.via === 'qr' ? '二维码' : '范围签到'}${discovery.quizCorrect ? ' · 小测完成' : ''}`
                  : ` · ${site.points} 分`}
              </Text>
            </View>
          </Pressable>
        );
      })}

      <Pressable
        style={styles.reset}
        onPress={() => {
          Alert.alert('清空这次演示？', '收集记录和发现点位置都会重置。', [
            { text: '取消', style: 'cancel' },
            { text: '重置', style: 'destructive', onPress: () => resetDemo() },
          ]);
        }}
      >
        <Text style={styles.resetText}>重置演示数据</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: 20 },
  kicker: { color: theme.moss, fontWeight: '700' },
  title: { fontSize: 34, fontWeight: '700', color: theme.ink, marginTop: 4 },
  lead: { color: theme.muted, lineHeight: 22, marginTop: 8, marginBottom: 16 },
  board: {
    backgroundColor: theme.cream,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 14,
    marginBottom: 14,
  },
  section: { fontWeight: '700', color: theme.ink, marginBottom: 8 },
  boardRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  rank: { width: 24, color: theme.muted, fontWeight: '700' },
  boardName: { flex: 1, color: theme.ink },
  me: { fontWeight: '800', color: theme.mossDark },
  boardPoints: { fontWeight: '700', color: theme.ink },
  card: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: theme.cream,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 14,
    marginBottom: 10,
  },
  locked: { opacity: 0.72 },
  emoji: { fontSize: 32, width: 44, textAlign: 'center' },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: theme.ink },
  cardMeta: { color: theme.muted, marginTop: 4 },
  reset: { alignItems: 'center', marginTop: 12, padding: 12 },
  resetText: { color: theme.clay, fontWeight: '700' },
});
