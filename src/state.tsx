import * as Location from 'expo-location';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SITES } from './data/sites';
import { emptyProgress, loadProgress, saveProgress } from './storage';
import { CaptureVia, LocationFix, Progress } from './types';

type LocationStatus = 'pending' | 'granted' | 'denied';

type DiscoveryContextValue = {
  ready: boolean;
  progress: Progress;
  fix: LocationFix | null;
  locationStatus: LocationStatus;
  totalPoints: number;
  capturedCount: number;
  requestLocation: () => Promise<void>;
  setAnchorTo: (fix: LocationFix) => Promise<void>;
  useCampusAnchor: () => Promise<void>;
  capture: (siteId: string, via: CaptureVia) => Promise<'new' | 'existing'>;
  markQuizCorrect: (siteId: string) => Promise<void>;
  resetDemo: () => Promise<void>;
};

const DiscoveryContext = createContext<DiscoveryContextValue | null>(null);

const CAMPUS: LocationFix = {
  latitude: 22.283,
  longitude: 114.1372,
  accuracy: null,
};

export function DiscoveryProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<Progress>(emptyProgress());
  const progressRef = useRef(progress);
  const [fix, setFix] = useState<LocationFix | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('pending');
  const watchRef = useRef<Location.LocationSubscription | null>(null);
  progressRef.current = progress;

  useEffect(() => {
    let cancelled = false;
    loadProgress().then((stored) => {
      if (!cancelled) {
        progressRef.current = stored;
        setProgress(stored);
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      watchRef.current?.remove();
    };
  }, []);

  const persist = async (recipe: (current: Progress) => Progress) => {
    const next = recipe(progressRef.current);
    progressRef.current = next;
    setProgress(next);
    await saveProgress(next);
  };

  const startWatch = async () => {
    watchRef.current?.remove();
    const current = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    setFix({
      latitude: current.coords.latitude,
      longitude: current.coords.longitude,
      accuracy: current.coords.accuracy,
    });
    watchRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 5,
        timeInterval: 2000,
      },
      (next) => {
        setFix({
          latitude: next.coords.latitude,
          longitude: next.coords.longitude,
          accuracy: next.coords.accuracy,
        });
      },
    );
  };

  const requestLocation = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      setLocationStatus('denied');
      return;
    }
    setLocationStatus('granted');
    await startWatch();
  };

  useEffect(() => {
    requestLocation().catch(() => setLocationStatus('denied'));
  }, []);

  useEffect(() => {
    if (!ready || progress.anchor || !fix) {
      return;
    }
    persist((current) =>
      current.anchor
        ? current
        : {
            ...current,
            anchor: { latitude: fix.latitude, longitude: fix.longitude },
          },
    );
  }, [ready, fix, progress.anchor]);

  const totalPoints = useMemo(() => {
    return SITES.reduce((sum, site) => {
      const discovery = progress.discoveries[site.id];
      if (!discovery) {
        return sum;
      }
      return sum + site.points + (discovery.quizCorrect ? 10 : 0);
    }, 0);
  }, [progress.discoveries]);

  const capturedCount = Object.keys(progress.discoveries).length;

  const value: DiscoveryContextValue = {
    ready,
    progress,
    fix,
    locationStatus,
    totalPoints,
    capturedCount,
    requestLocation,
    setAnchorTo: async (nextFix) => {
      await persist((current) => ({
        ...current,
        anchor: { latitude: nextFix.latitude, longitude: nextFix.longitude },
      }));
    },
    useCampusAnchor: async () => {
      await persist((current) => ({
        ...current,
        anchor: { latitude: CAMPUS.latitude, longitude: CAMPUS.longitude },
      }));
    },
    capture: async (siteId, via) => {
      if (progressRef.current.discoveries[siteId]) {
        return 'existing';
      }
      await persist((current) => ({
        ...current,
        discoveries: {
          ...current.discoveries,
          [siteId]: { capturedAt: Date.now(), via, quizCorrect: false },
        },
      }));
      return 'new';
    },
    markQuizCorrect: async (siteId) => {
      const discovery = progressRef.current.discoveries[siteId];
      if (!discovery || discovery.quizCorrect) {
        return;
      }
      await persist((current) => {
        const found = current.discoveries[siteId];
        if (!found || found.quizCorrect) {
          return current;
        }
        return {
          ...current,
          discoveries: {
            ...current.discoveries,
            [siteId]: { ...found, quizCorrect: true },
          },
        };
      });
    },
    resetDemo: async () => {
      await persist(() => emptyProgress());
    },
  };

  return <DiscoveryContext.Provider value={value}>{children}</DiscoveryContext.Provider>;
}

export function useDiscovery(): DiscoveryContextValue {
  const value = useContext(DiscoveryContext);
  if (!value) {
    throw new Error('useDiscovery must be used within DiscoveryProvider');
  }
  return value;
}
