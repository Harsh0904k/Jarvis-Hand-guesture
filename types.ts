
// Visual modes for the HUD and 3D hand visualizer
export enum VisualTemplate {
  CORE = 'CORE',
  AIR_PAINTING = 'AIR_PAINTING',
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface HandLandmarks {
  points: Point3D[]; // 21 landmarks
  label: 'Left' | 'Right';
  score: number;
}

export interface HandTrackingData {
  hands: HandLandmarks[];
}
