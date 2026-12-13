export type LatLng = {
  latitude: number;
  longitude: number;
};

export type Fact = {
  title: string;
  text: string;
  keywords: string[];
};

export type Quiz = {
  question: string;
  options: string[];
  answerIndex: number;
};

export type Site = {
  id: string;
  name: string;
  venue: string;
  northMeters: number;
  eastMeters: number;
  radiusMeters: number;
  points: number;
  creature: {
    name: string;
    latin: string;
    emoji: string;
    status: string;
  };
  summary: string;
  facts: Fact[];
  prompts: string[];
  quiz: Quiz;
};

export type CaptureVia = 'qr' | 'geofence';

export type Discovery = {
  capturedAt: number;
  via: CaptureVia;
  quizCorrect: boolean;
};

export type Progress = {
  anchor: LatLng | null;
  discoveries: Record<string, Discovery>;
};

export type LocationFix = LatLng & {
  accuracy: number | null;
};
