import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker, Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SITES } from '../data/sites';
import { distanceMeters, formatDistance, offsetMeters } from '../geo';
import { RootStackParamList, TabParamList } from '../navigation';
import { useDiscovery } from '../state';
import { theme } from '../theme';
import { Site } from '../types';

type MapNav = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Map'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function MapScreen() {
  const navigation = useNavigation<MapNav>();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const didFrame = useRef(false);
  const {
    progress,
    fix,
    locationStatus,
    totalPoints,
    capturedCount,
    requestLocation,
    setAnchorTo,
    useCampusAnchor,
    capture,
  } = useDiscovery();
  const [selectedId, setSelectedId] = useState<string>(SITES[0].id);

  const placed = useMemo(() => {
    if (!progress.anchor) {
      return [];
    }
    return SITES.map((site) => {
      const coordinate = offsetMeters(progress.anchor!, site.northMeters, site.eastMeters);
      const distance = fix ? distanceMeters(fix, coordinate) : null;
      return { site, coordinate, distance };
    });
  }, [progress.anchor, fix]);

  const selected = placed.find((item) => item.site.id === selectedId) ?? placed[0];

  useEffect(() => {
    if (!fix || didFrame.current) {
      return;
    }
    didFrame.current = true;
    mapRef.current?.animateToRegion(regionAround(fix.latitude, fix.longitude), 600);
  }, [fix]);

  const checkIn = async (site: Site) => {
    await capture(site.id, 'geofence');
    navigation.navigate('Creature', { siteId: site.id, justCaptured: true });
  };

  return (
    <View style={styles.screen}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        showsUserLocation
        showsMyLocationButton={false}
        initialRegion={regionAround(22.283, 114.1372)}
        mapType="standard"
      >
        {placed.map(({ site, coordinate }) => {
          const captured = Boolean(progress.discoveries[site.id]);
          return (
            <Marker
              key={site.id}
              coordinate={coordinate}
              title={site.creature.name}
              description={site.name}
              pinColor={captured ? '#1F6B45' : '#B6402A'}
              onPress={() => setSelectedId(site.id)}
            />
          );
        })}
        {placed.map(({ site, coordinate }) => (
          <Circle
            key={`${site.id}-zone`}
            center={coordinate}
            radius={site.radiusMeters}
            fillColor="rgba(31, 107, 69, 0.16)"
            strokeColor="rgba(31, 107, 69, 0.7)"
            strokeWidth={1}
          />
        ))}
      </MapView>

      <View style={[styles.topCard, { top: insets.top + 10 }]}>
        <Text style={styles.brand}>EcoCache</Text>
        <Text style={styles.topMeta}>
          {capturedCount}/{SITES.length} 只 · {totalPoints} 分
        </Text>
      </View>

      <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        {locationStatus === 'denied' && !progress.anchor ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>需要定位才能放置发现点</Text>
            <Text style={styles.body}>
              允许定位后，三个演示站点会落在你身边。也可以先用香港大学作为地图中心，扫码仍然可用。
            </Text>
            <View style={styles.row}>
              <Pressable style={styles.primary} onPress={requestLocation}>
                <Text style={styles.primaryText}>允许定位</Text>
              </Pressable>
              <Pressable style={styles.secondary} onPress={useCampusAnchor}>
                <Text style={styles.secondaryText}>使用港大位置</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {selected ? (
          <SitePanel
            site={selected.site}
            distance={selected.distance}
            accuracy={fix?.accuracy ?? null}
            captured={Boolean(progress.discoveries[selected.site.id])}
            onCheckIn={() => checkIn(selected.site)}
            onOpen={() => navigation.navigate('Creature', { siteId: selected.site.id })}
            onScan={() => navigation.navigate('Scan')}
          />
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>正在取得位置</Text>
            <Text style={styles.body}>第一次定位成功后，发现点会显示在你附近的地图上。</Text>
          </View>
        )}

        <View style={styles.row}>
          <Pressable
            style={styles.linkButton}
            onPress={() => {
              if (!fix) {
                return;
              }
              didFrame.current = true;
              mapRef.current?.animateToRegion(regionAround(fix.latitude, fix.longitude), 500);
            }}
          >
            <Text style={styles.linkText}>回到我的位置</Text>
          </Pressable>
          <Pressable
            style={styles.linkButton}
            onPress={() => {
              if (fix) {
                setAnchorTo(fix);
                mapRef.current?.animateToRegion(regionAround(fix.latitude, fix.longitude), 500);
              }
            }}
          >
            <Text style={styles.linkText}>把发现点移到身边</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function SitePanel({
  site,
  distance,
  accuracy,
  captured,
  onCheckIn,
  onOpen,
  onScan,
}: {
  site: Site;
  distance: number | null;
  accuracy: number | null;
  captured: boolean;
  onCheckIn: () => void;
  onOpen: () => void;
  onScan: () => void;
}) {
  const inRange = distance !== null && distance <= site.radiusMeters;
  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>
        {site.creature.emoji} {site.venue}
      </Text>
      <Text style={styles.cardTitle}>
        {site.creature.name}
        <Text style={styles.status}>  {site.creature.status}</Text>
      </Text>
      <Text style={styles.body}>{site.name} · 签到半径 {site.radiusMeters} 米 · 捕获 {site.points} 分</Text>
      <Text style={[styles.distance, inRange && styles.distanceReady]}>
        {distance === null
          ? '还没有你的位置'
          : inRange
            ? `已进入范围 · 距中心 ${formatDistance(distance)}`
            : `距中心 ${formatDistance(distance)} · 还差 ${formatDistance(distance - site.radiusMeters)}`}
      </Text>
      {accuracy !== null && accuracy > site.radiusMeters ? (
        <Text style={styles.note}>当前定位精度约 {Math.round(accuracy)} 米，室内可能会把你标进或标出签到圈。</Text>
      ) : null}
      <View style={styles.row}>
        {captured ? (
          <Pressable style={styles.primary} onPress={onOpen}>
            <Text style={styles.primaryText}>查看生物</Text>
          </Pressable>
        ) : (
          <Pressable
            style={[styles.primary, !inRange && styles.disabled]}
            disabled={!inRange}
            onPress={onCheckIn}
          >
            <Text style={styles.primaryText}>{inRange ? '范围内签到' : '走近后才能签到'}</Text>
          </Pressable>
        )}
        <Pressable style={styles.secondary} onPress={onScan}>
          <Text style={styles.secondaryText}>扫二维码</Text>
        </Pressable>
      </View>
    </View>
  );
}

function regionAround(latitude: number, longitude: number): Region {
  return {
    latitude,
    longitude,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  topCard: {
    position: 'absolute',
    left: 16,
    right: 16,
    backgroundColor: theme.cream,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.line,
  },
  brand: { fontSize: 20, fontWeight: '700', color: theme.mossDark },
  topMeta: { color: theme.muted, fontWeight: '600' },
  bottom: { position: 'absolute', left: 12, right: 12, bottom: 8, gap: 8 },
  card: {
    backgroundColor: theme.cream,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.line,
    gap: 6,
  },
  kicker: { color: theme.moss, fontWeight: '700' },
  cardTitle: { fontSize: 22, fontWeight: '700', color: theme.ink },
  status: { fontSize: 14, color: theme.clay, fontWeight: '700' },
  body: { color: theme.muted, lineHeight: 20 },
  distance: { color: theme.ink, fontWeight: '700', marginTop: 4 },
  distanceReady: { color: theme.moss },
  note: { color: theme.amber, fontSize: 12, lineHeight: 18 },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  primary: {
    flex: 1,
    backgroundColor: theme.moss,
    borderRadius: 12,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  primaryText: { color: '#fff', fontWeight: '700' },
  secondary: {
    flex: 1,
    borderRadius: 12,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.moss,
    paddingHorizontal: 10,
  },
  secondaryText: { color: theme.mossDark, fontWeight: '700' },
  disabled: { opacity: 0.45 },
  linkButton: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  linkText: { color: theme.mossDark, fontWeight: '700', fontSize: 13 },
});
