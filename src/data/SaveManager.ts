export interface GameProgress {
  chapter: number;
  currentLevelIndex: number;
  completedLevels: number[];
  buildings: {
    id: string;
    completedFloors: number;
    unlocked: boolean;
  }[];
}

export class SaveManager {
  private static _instance: SaveManager;
  private progress!: GameProgress;

  static getInstance(): SaveManager {
    if (!SaveManager._instance) {
      SaveManager._instance = new SaveManager();
      SaveManager._instance.load();
    }
    return SaveManager._instance;
  }

  private constructor() {}

  private load() {
    try {
      const saved = localStorage.getItem('roomBuilder_v2');
      if (saved) {
        this.progress = JSON.parse(saved);
      } else {
        this.progress = this.getDefaultProgress();
      }
    } catch {
      this.progress = this.getDefaultProgress();
    }
  }

  private getDefaultProgress(): GameProgress {
    return {
      chapter: 1,
      currentLevelIndex: 0,
      completedLevels: [],
      buildings: [
        { id: 'apt', completedFloors: 0, unlocked: true },
        { id: 'B02', completedFloors: 0, unlocked: false },
        { id: 'B03', completedFloors: 0, unlocked: false },
        { id: 'B04', completedFloors: 0, unlocked: false },
        { id: 'B05', completedFloors: 0, unlocked: false },
        { id: 'B06', completedFloors: 0, unlocked: false },
        { id: 'B07', completedFloors: 0, unlocked: false },
        { id: 'B08', completedFloors: 0, unlocked: false },
        { id: 'B09', completedFloors: 0, unlocked: false },
        { id: 'B10', completedFloors: 0, unlocked: false },
      ],
    };
  }

  save() {
    try {
      localStorage.setItem('roomBuilder_v2', JSON.stringify(this.progress));
    } catch { /* ignore */ }
  }

  getProgress(): GameProgress {
    return this.progress;
  }

  completeLevel(levelIndex: number) {
    if (!this.progress.completedLevels.includes(levelIndex)) {
      this.progress.completedLevels.push(levelIndex);
    }

    // 更新楼栋进度（公寓5关对应公寓楼层）
    if (levelIndex < 5) {
      const apt = this.progress.buildings.find(b => b.id === 'apt');
      if (apt) {
        apt.completedFloors = Math.max(apt.completedFloors, levelIndex + 1);
        // 公寓5关全完成 → 解锁第二章
        if (apt.completedFloors >= 5) {
          this.progress.chapter = 2;
          this.progress.buildings.forEach(b => {
            if (b.id !== 'apt') b.unlocked = true;
          });
        }
      }
    }

    this.save();
  }

  reset() {
    this.progress = this.getDefaultProgress();
    this.save();
  }
}
