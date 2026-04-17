import * as Phaser from 'phaser';
import { SaveManager } from '../data/SaveManager';
import floorMeta from '../config/levels/floor_meta.json';

const FLOOR_DATA = floorMeta as {
  floor: number;
  name: string;
  subtitle: string;
  levelIndex: number;
  roomBg: string;
  wallLine: number;
}[];

export class ApartmentScene extends Phaser.Scene {
  private saveManager!: SaveManager;

  constructor() {
    super({ key: 'ApartmentScene' });
  }

  init(data: { buildingId?: string }) {
    this.saveManager = SaveManager.getInstance();
  }

  create() {
    const progress = this.saveManager.getProgress();
    const apt = progress.buildings.find(b => b.id === 'apt');
    const completedFloors = apt?.completedFloors ?? 0;

    this.drawBackground();
    this.drawHeader();
    this.drawBuildingFacade(completedFloors);
    this.drawFloorCards(completedFloors);
    this.drawBackButton();
  }

  private drawBackground() {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0xFFF8F0, 0xFFF8F0, 0xF5E6D3, 0xF5E6D3, 1);
    bg.fillRect(0, 0, 480, 854);
  }

  private drawHeader() {
    const bar = this.add.graphics();
    bar.fillStyle(0xFFFFFF, 0.95);
    bar.fillRect(0, 0, 480, 52);
    bar.fillStyle(0xE8E0D0, 1);
    bar.fillRect(0, 50, 480, 2);

    this.add.text(240, 26, '🏠 Hanna的公寓', {
      fontSize: '17px', color: '#795548', fontFamily: 'Arial', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(200);

    this.add.text(240, 72, '选择楼层开始装修', {
      fontSize: '13px', color: '#AAA', fontFamily: 'Arial',
    }).setOrigin(0.5).setDepth(200);
  }

  private drawBuildingFacade(completedFloors: number) {
    const fx = 55, fy = 110, aptW = 70, aptH = 270;
    const g = this.add.graphics();

    // 地基
    g.fillStyle(0xC4A46C, 1);
    g.fillRect(fx - 15, fy + aptH, aptW + 30, 18);

    // 主体
    g.fillStyle(0xF5E6D3, 1);
    g.fillRect(fx, fy, aptW, aptH);
    g.lineStyle(2, 0xC4A46C, 1);
    g.strokeRect(fx, fy, aptW, aptH);

    // 屋顶
    g.fillStyle(0x8B7355, 1);
    g.fillRect(fx - 5, fy - 16, aptW + 10, 20);
    g.lineStyle(1, 0x6B5335, 1);
    g.strokeRect(fx - 5, fy - 16, aptW + 10, 20);

    // 烟囱
    g.fillStyle(0xA0522D, 1);
    g.fillRect(fx + aptW - 14, fy - 30, 10, 16);

    // 每层窗户
    for (let floor = 0; floor < 5; floor++) {
      const fy2 = fy + aptH - (floor + 1) * (aptH / 5);
      const done = floor < completedFloors;
      const isTop = floor === 4;

      // 完成高亮
      if (done) {
        g.lineStyle(2, 0x4CAF50, 0.6);
        g.strokeRect(fx + 1, fy2 + 1, aptW - 2, aptH / 5 - 2);
      }

      // 窗户
      for (let w = 0; w < 2; w++) {
        const wx = fx + 6 + w * 32;
        g.fillStyle(done ? 0xFFE082 : 0x4A5A7A, done ? 0.95 : 0.8);
        g.fillRect(wx, fy2 + 6, 26, 22);
        g.lineStyle(1, done ? 0x8B7355 : 0x555566, 1);
        g.strokeRect(wx, fy2 + 6, 26, 22);
        g.lineBetween(wx + 13, fy2 + 6, wx + 13, fy2 + 28);
        g.lineBetween(wx, fy2 + 17, wx + 26, fy2 + 17);
      }

      // 顶层阳台
      if (isTop) {
        g.fillStyle(0xD0B89A, 1);
        g.fillRect(fx - 10, fy2 + 2, 12, 28);
        g.fillRect(fx + aptW - 2, fy2 + 2, 12, 28);
        g.lineStyle(1, 0xB0987A, 1);
        g.lineBetween(fx - 10, fy2 + 2, fx + aptW + 10, fy2 + 2);
      }
    }

    // 门
    g.fillStyle(completedFloors >= 1 ? 0x8B6914 : 0x555555, 1);
    g.fillRect(fx + aptW / 2 - 10, fy + aptH - 28, 20, 28);
    g.fillStyle(0xFFD700, 1);
    g.fillCircle(fx + aptW / 2 + 6, fy + aptH - 14, 2);

    // 层数进度点
    for (let i = 0; i < 5; i++) {
      const dotY = fy + 20 + i * 50;
      const dotColor = i < completedFloors ? 0x4CAF50 : i === completedFloors ? 0x2196F3 : 0xCCCCCC;
      g.fillStyle(dotColor, 1);
      g.fillCircle(fx + aptW + 20, dotY, 6);
    }

    // 楼层标注
    const labels = ['大堂', '2F客厅', '3F蹦蹦', '4F糖糖', '5FHanna'];
    labels.forEach((label, i) => {
      const labelY = fy + 15 + i * 50;
      this.add.text(fx - 8, labelY, label, {
        fontSize: '8px', color: i < completedFloors ? '#4CAF50' : i === completedFloors ? '#2196F3' : '#CCC',
        fontFamily: 'Arial',
      }).setOrigin(1, 0.5).setDepth(12);
    });
  }

  private drawFloorCards(completedFloors: number) {
    const startX = 150;
    const startY = 120;
    const cardW = 290;
    const cardH = 122;
    const gap = 10;

    FLOOR_DATA.forEach((floor, i) => {
      const y = startY + i * (cardH + gap);
      this.drawFloorCard(startX, y, cardW, cardH, floor, i, completedFloors);
    });
  }

  private drawFloorCard(x: number, y: number, w: number, h: number,
                        floor: typeof FLOOR_DATA[0], index: number, completedFloors: number) {
    const done = floor.floor <= completedFloors;
    const unlocked = floor.floor <= completedFloors + 1;
    const container = this.add.container(x, y).setDepth(10);

    const bg = this.add.graphics();
    bg.fillStyle(done ? 0xF1F8E9 : 0xFFFFFF, 1);
    bg.lineStyle(done ? 2 : 1.5, done ? 0x81C784 : 0xC4A46C, 1);
    bg.fillRoundedRect(0, 0, w, h, 12);
    bg.strokeRoundedRect(0, 0, w, h, 12);

    // 楼层图标
    const iconBg = this.add.graphics();
    const iconColors: Record<number, number> = { 1: 0x8B6914, 2: 0x2196F3, 3: 0xE91E63, 4: 0xFF9800, 5: 0x9C27B0 };
    iconBg.fillStyle(unlocked ? (iconColors[floor.floor] ?? 0x607D8B) : 0xCCCCCC, 1);
    iconBg.fillRoundedRect(0, 0, 50, 50, 10);
    const iconLabel = floor.floor === 1 ? '🚪' : floor.floor === 5 ? '🌿' : `${floor.floor}F`;
    const icon = this.add.text(25, 25, iconLabel, {
      fontSize: floor.floor === 5 ? '18px' : '16px',
      color: '#FFF', fontFamily: 'Arial', fontStyle: 'bold',
    }).setOrigin(0.5);

    // 名称
    const nameText = this.add.text(65, 18, floor.name, {
      fontSize: '15px', color: unlocked ? '#333' : '#AAA', fontFamily: 'Arial', fontStyle: 'bold',
    }).setDepth(12);

    // 副标题
    const subText = this.add.text(65, 42, floor.subtitle, {
      fontSize: '12px', color: unlocked ? '#888' : '#CCC', fontFamily: 'Arial',
    }).setDepth(12);

    // 状态
    const statusText = this.add.text(w - 16, h / 2, done ? '✓ 完成' : unlocked ? '▶ 进入' : '🔒 未解锁', {
      fontSize: '13px',
      color: done ? '#4CAF50' : unlocked ? '#2196F3' : '#CCC',
      fontFamily: 'Arial', fontStyle: 'bold',
    }).setOrigin(1, 0.5).setDepth(12);

    // 进度条
    const barBg = this.add.graphics();
    barBg.fillStyle(0xEEEEEE, 1);
    barBg.fillRoundedRect(65, h - 22, w - 120, 8, 4);
    const barFill = this.add.graphics();
    if (done) {
      barFill.fillStyle(0x4CAF50, 1);
      barFill.fillRoundedRect(65, h - 22, w - 120, 8, 4);
    }

    container.add([bg, iconBg, icon, nameText, subText, statusText, barBg, barFill]);
    container.setSize(w, h);

    if (unlocked) {
      container.setInteractive({ useHandCursor: true });
      container.on('pointerdown', () => {
        this.scene.start('RoomScene', {
          levelIndex: floor.levelIndex,
          buildingId: 'apt',
          floor: floor.floor,
        });
      });
      container.on('pointerover', () => {
        if (!done) {
          this.tweens.add({ targets: container, x: x + 4, duration: 120 });
        }
      });
      container.on('pointerout', () => {
        this.tweens.add({ targets: container, x, duration: 120 });
      });
    }
  }

  private drawBackButton() {
    const btn = this.add.graphics();
    btn.fillStyle(0xFFFFFF, 0.9);
    btn.fillRoundedRect(0, 0, 70, 32, 8);
    btn.lineStyle(1.5, 0xC4A46C, 1);
    btn.strokeRoundedRect(0, 0, 70, 32, 8);
    const label = this.add.text(35, 16, '← 返回', {
      fontSize: '13px', color: '#795548', fontFamily: 'Arial',
    }).setOrigin(0.5);
    const backBtn = this.add.container(0, 0, [btn, label]);
    backBtn.setSize(70, 32).setPosition(10, 12).setDepth(200);
    backBtn.setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => this.scene.start('CityViewScene'));
  }
}
