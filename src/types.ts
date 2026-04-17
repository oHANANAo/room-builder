export interface FurnitureConfig {
  id: string;
  name: string;
  color: string;
  width: number;
  height: number;
  targetPosition: { x: number; y: number };
  parentId: string | null;
  shape: 'rect' | 'circle';
}

export interface LevelConfig {
  levelId: string;
  levelName: string;
  floor?: number;
  roomBg: string;
  wallLine?: number;
  roomWidth?: number;
  roomHeight?: number;
  furniture: FurnitureConfig[];
  furnitureQueue: string[];
  cardboardBoxPositions: { x: number; y: number }[];
}
