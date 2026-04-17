import * as Phaser from 'phaser';
import { SaveManager } from '../data/SaveManager';
import floorMeta from '../config/levels/floor_meta.json';

const FLOOR_NAMES: Record<number, string> = {
  1: '大堂',
  2: '2F 客厅',
  3: '3F 蹦蹦的房间',
  4: '4F 糖糖的房间',
  5: '5F Hanna的房间',
};

export class CityViewScene extends Phaser.Scene {
  private saveManager!: SaveManager;
  private isNeighborhoodMode = false;
  private aptCompletedFloors = 0;

  constructor() {
    super({ key: 'CityViewScene' });
  }

  create() {
    this.saveManager = SaveManager.getInstance();
    const progress = this.saveManager.getProgress();
    this.aptCompletedFloors = progress.buildings.find(b => b.id === 'apt')?.completedFloors ?? 0;
    this.isNeighborhoodMode = progress.chapter >= 2;

    this.drawBackground();
    this.drawStreet();
    this.drawAllBuildings();
    this.drawUI();
  }

  private drawBackground() {
    const g = this.add.graphics();

    // 天空渐变（乌冬旅店风格）
    for (let i = 0; i < 20; i++) {
      const t = i / 20;
      const r = Math.floor(255 - t * 70);
      const gv = Math.floor(245 - t * 50);
      const b = Math.floor(230 - t * 90);
      g.fillStyle((r << 16) | (gv << 8) | b, 1);
      g.fillRect(0, i * (854 * 0.6 / 20), 480, 854 * 0.6 / 20 + 1);
    }

    // 云朵
    this.drawCloud(g, 60, 50, 0.9);
    this.drawCloud(g, 200, 30, 0.7);
    this.drawCloud(g, 360, 55, 0.85);
    this.drawCloud(g, 440, 25, 0.5);

    // 远处小山丘
    g.fillStyle(0x6BB840, 0.4);
    g.fillEllipse(100, 510, 200, 80);
    g.fillEllipse(380, 500, 180, 70);
    g.fillEllipse(240, 515, 220, 60);
  }

  private drawCloud(g: Phaser.GameObjects.Graphics, x: number, y: number, scale: number) {
    g.fillStyle(0xFFFFFF, 0.65);
    g.fillCircle(x, y, 22 * scale);
    g.fillCircle(x + 28 * scale, y - 8 * scale, 28 * scale);
    g.fillCircle(x + 60 * scale, y, 20 * scale);
    g.fillCircle(x + 16 * scale, y + 12 * scale, 16 * scale);
  }

  private drawStreet() {
    const g = this.add.graphics();
    // 草地
    g.fillStyle(0x7EC850, 1);
    g.fillRect(0, 510, 480, 344);
    // 草地高光
    g.fillStyle(0x8DD860, 0.5);
    g.fillRect(0, 510, 480, 6);
    // 草地纹理
    g.fillStyle(0x6BB840, 0.6);
    for (let i = 0; i < 35; i++) {
      const x = (i * 33 + 5) % 480;
      const y = 520 + (i * 29) % 280;
      g.fillRect(x, y, 2, 9);
    }
    // 小路
    g.fillStyle(0xD0C0A0, 1);
    g.fillRect(215, 510, 50, 344);
    g.fillStyle(0xC0B090, 1);
    g.fillRect(225, 510, 8, 344);
    // 人行道
    g.fillStyle(0xE0D0B0, 1);
    g.fillRect(0, 600, 480, 12);
    g.fillRect(0, 720, 480, 8);
    // 人行横道
    g.fillStyle(0xE8E0C0, 1);
    for (let i = 0; i < 6; i++) {
      g.fillRect(20 + i * 76, 660, 55, 5);
    }
    // 路灯
    for (let i = 0; i < 3; i++) {
      const lx = 50 + i * 190;
      g.fillStyle(0x888888, 1);
      g.fillRect(lx, 500, 4, 120);
      g.fillStyle(0xFFD700, 0.6);
      g.fillCircle(lx + 2, 495, 10);
      // 灯光
      g.fillStyle(0xFFE082, 0.08);
      g.fillCircle(lx + 2, 495, 40);
    }
    // 树木
    const treePositions = [[20, 520], [430, 530], [380, 560], [80, 560]];
    treePositions.forEach(([tx, ty]) => this.drawTree(g, tx, ty));
  }

  private drawTree(g: Phaser.GameObjects.Graphics, x: number, y: number) {
    g.fillStyle(0x8B6914, 1);
    g.fillRect(x, y, 8, 25);
    g.fillStyle(0x228B22, 1);
    g.fillCircle(x + 4, y - 5, 22);
    g.fillCircle(x - 6, y + 2, 15);
    g.fillCircle(x + 14, y + 2, 15);
    g.fillStyle(0x32CD32, 0.5);
    g.fillCircle(x + 4, y - 8, 14);
  }

  // ============================================================
  // 第一章：公寓居中放大
  // ============================================================
  private drawAllBuildings() {
    if (this.isNeighborhoodMode) {
      this.drawNeighborhood();
    } else {
      this.drawApartmentFocused();
    }
  }

  private drawApartmentFocused() {
    // 公寓居中（x=160，即480/2 - 80/2=200，实际居中要160）
    const aptX = 200, aptY = 240;
    const aptW = 80, aptH = 290;
    const floors = 5;
    const g = this.add.graphics();

    // 地面基础
    g.fillStyle(0xC4A46C, 1);
    g.fillRect(aptX - 20, aptY + aptH, aptW + 40, 20);

    // 主体
    g.fillStyle(0xF5E6D3, 1);
    g.fillRect(aptX, aptY, aptW, aptH);
    g.lineStyle(2, 0xC4A46C, 1);
    g.strokeRect(aptX, aptY, aptW, aptH);

    // 屋顶
    g.fillStyle(0x8B7355, 1);
    g.fillRect(aptX - 6, aptY - 18, aptW + 12, 22);
    g.lineStyle(1, 0x6B5335, 1);
    g.strokeRect(aptX - 6, aptY - 18, aptW + 12, 22);

    // 烟囱
    g.fillStyle(0xA0522D, 1);
    g.fillRect(aptX + aptW - 15, aptY - 32, 10, 18);

    // 每层
    for (let floor = 0; floor < floors; floor++) {
      const fy = aptY + aptH - (floor + 1) * (aptH / floors);
      const isTop = floor === floors - 1;
      const done = floor < this.aptCompletedFloors;

      // 楼层高亮框
      if (floor < this.aptCompletedFloors) {
        g.lineStyle(2, 0x4CAF50, 0.5);
        g.strokeRect(aptX + 1, fy + 1, aptW - 2, aptH / floors - 2);
      }

      // 窗户 ×2
      for (let w = 0; w < 2; w++) {
        const wx = aptX + 8 + w * 34;
        g.fillStyle(done ? 0xFFE082 : 0x4A5A7A, done ? 0.95 : 0.85);
        g.fillRect(wx, fy + 8, 28, 24);
        g.lineStyle(1, done ? 0x8B7355 : 0x555566, 1);
        g.strokeRect(wx, fy + 8, 28, 24);
        g.lineBetween(wx + 14, fy + 8, wx + 14, fy + 32);
        g.lineBetween(wx, fy + 20, wx + 28, fy + 20);
      }

      // 顶层专属：阳台
      if (isTop) {
        g.fillStyle(0xD0B89A, 1);
        g.fillRect(aptX - 12, fy + 5, 15, 30);
        g.fillRect(aptX + aptW - 3, fy + 5, 15, 30);
        g.lineStyle(1, 0xB0987A, 1);
        g.lineBetween(aptX - 12, fy + 5, aptX + aptW + 12, fy + 5);
      }
    }

    // 大门（1F）
    g.fillStyle(this.aptCompletedFloors >= 1 ? 0x8B6914 : 0x555555, 1);
    g.fillRect(aptX + aptW / 2 - 11, aptY + aptH - 30, 22, 30);
    g.lineStyle(1, 0x5A4010, 1);
    g.strokeRect(aptX + aptW / 2 - 11, aptY + aptH - 30, 22, 30);
    g.fillStyle(0xFFD700, 1);
    g.fillCircle(aptX + aptW / 2 + 6, aptY + aptH - 15, 2);

    // 公寓名称
    const nameTag = this.add.text(aptX + aptW / 2, aptY - 30, '🏠 Hanna的公寓', {
      fontSize: '14px', color: '#795548', fontFamily: 'Arial', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(12);

    // 进度
    const progText = this.add.text(aptX + aptW / 2, aptY + aptH + 28, `📦 ${this.aptCompletedFloors}/${floors} 关完成`, {
      fontSize: '12px', color: '#795548', fontFamily: 'Arial',
    }).setOrigin(0.5).setDepth(12);

    // 四周装饰树
    const decorTrees = [[aptX - 35, aptY + 40], [aptX + aptW + 20, aptY + 60],
                         [aptX - 25, aptY + 150], [aptX + aptW + 15, aptY + 170],
                         [aptX - 15, aptY + 240], [aptX + aptW + 10, aptY + 250]];
    decorTrees.forEach(([tx, ty]) => {
      const tg = this.add.graphics();
      tg.fillStyle(0x8B6914, 1);
      tg.fillRect(tx as number, ty as number, 6, 20);
      tg.fillStyle(0x228B22, 1);
      tg.fillCircle((tx as number) + 3, (ty as number) - 5, 18);
    });

    // 整栋可点击
    const container = this.add.container(0, 0).setDepth(10);
    container.setSize(aptW + 40, aptH + 80);
    container.setPosition(aptX - 20, aptY - 30);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => {
      // 先进楼层卡片页（两步：选楼层 → 选房间）
      this.scene.start('ApartmentScene', { buildingId: 'apt' });
    });
    container.on('pointerover', () => {
      this.tweens.add({ targets: container, scaleX: 1.04, scaleY: 1.04, duration: 150, yoyo: true });
    });
  }

  // ============================================================
  // 第二章：街区视图（9栋别墅 + 缩小的公寓）
  // ============================================================
  private drawNeighborhood() {
    const buildings = [
      // 公寓（缩小左上）
      { id: 'apt',  name: 'Hanna的公寓', theme: '第一章',    x: 30,  y: 370, floors: 5, color1: 0xF5E6D3, color2: 0xC4A46C, roofColor: 0x8B7355, accent: 0xCD853F, unlocked: true,  completed: this.aptCompletedFloors >= 5 },
      // 9栋别墅
      { id: 'B02',  name: '花园洋房',   theme: '自然花园',  x: 150, y: 360, floors: 2, color1: 0xD4E6C3, color2: 0xB8D19A, roofColor: 0x7A9F5A, accent: 0x6B8E4E, unlocked: false, completed: false },
      { id: 'B03',  name: '海边小屋',   theme: '海洋度假',  x: 270, y: 370, floors: 1, color1: 0xC5DFF0, color2: 0xA8D4EA, roofColor: 0x5B9BC0, accent: 0x87CEEB, unlocked: false, completed: false },
      { id: 'B04',  name: '森林树屋',   theme: '绿野仙踪',  x: 370, y: 355, floors: 2, color1: 0xC8E6C9, color2: 0xA5D6A7, roofColor: 0x388E3C, accent: 0x66BB6A, unlocked: false, completed: false },
      { id: 'B05',  name: '糖果小屋',   theme: '梦幻糖果',  x: 55,  y: 570, floors: 1, color1: 0xFCE4EC, color2: 0xF8BBD0, roofColor: 0xEC407A, accent: 0xF48FB1, unlocked: false, completed: false },
      { id: 'B06',  name: '星空观测站', theme: '宇宙星空',  x: 175, y: 580, floors: 3, color1: 0xE8EAF6, color2: 0xC5CAE9, roofColor: 0x3949AB, accent: 0x7986CB, unlocked: false, completed: false },
      { id: 'B07',  name: '日式茶室',   theme: '禅意和风',  x: 295, y: 575, floors: 2, color1: 0xFFF8E1, color2: 0xFFECB3, roofColor: 0x795548, accent: 0x8D6E63, unlocked: false, completed: false },
      { id: 'B08',  name: '音乐城堡',   theme: '梦幻乐章',  x: 400, y: 565, floors: 2, color1: 0xF3E5F5, color2: 0xE1BEE7, roofColor: 0x8E24AA, accent: 0xBA68C8, unlocked: false, completed: false },
      { id: 'B09',  name: '艺术画廊',   theme: '文艺复兴',  x: 55,  y: 730, floors: 2, color1: 0xFFF3E0, color2: 0xFFE0B2, roofColor: 0xBF360C, accent: 0xFF7043, unlocked: false, completed: false },
      { id: 'B10',  name: '冰雪宫殿',   theme: '梦幻冰晶',  x: 220, y: 730, floors: 2, color1: 0xE3F2FD, color2: 0xBBDEFB, roofColor: 0x1565C0, accent: 0x64B5F6, unlocked: false, completed: false },
    ];

    buildings.forEach(b => this.drawSmallBuilding(b));
  }

  private drawSmallBuilding(b: any) {
    const container = this.add.container(b.x, b.y).setDepth(10);
    const g = this.add.graphics();
    const bw = 80, bh = 60 + b.floors * 28;

    // 主体
    g.fillStyle(b.color1, 1);
    g.fillRect(0, 0, bw, bh);

    // 屋顶
    if (b.id === 'B07') {
      // 日式坡屋顶
      g.fillStyle(b.roofColor, 1);
      g.beginPath();
      g.moveTo(-8, 0);
      g.lineTo(bw / 2, -24);
      g.lineTo(bw + 8, 0);
      g.closePath();
      g.fillPath();
    } else {
      g.fillStyle(b.roofColor, 1);
      g.beginPath();
      g.moveTo(-4, 0);
      g.lineTo(bw / 2, -16);
      g.lineTo(bw + 4, 0);
      g.closePath();
      g.fillPath();
    }

    // 窗户
    const wCol = b.completed ? 0xFFE082 : 0x4A5A7A;
    g.fillStyle(wCol, b.completed ? 0.95 : 0.85);
    g.fillRect(8, 12, 22, 18);
    g.fillRect(bw - 30, 12, 22, 18);

    // 门
    g.fillStyle(b.completed ? b.roofColor : 0x555555, 1);
    g.fillRect(bw / 2 - 9, bh - 28, 18, 28);

    // 名称标签
    const nameTag = this.add.text(bw / 2, bh + 10, b.name, {
      fontSize: '10px', color: b.completed ? '#4CAF50' : '#666', fontFamily: 'Arial', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(12);
    const themeTag = this.add.text(bw / 2, bh + 24, b.theme, {
      fontSize: '8px', color: '#AAA', fontFamily: 'Arial',
    }).setOrigin(0.5).setDepth(12);
    const progTag = this.add.text(bw / 2, bh + 36, `${b.completed ? '✓ 竣工' : '🔒 待解锁'}`, {
      fontSize: '9px', color: b.completed ? '#4CAF50' : '#CCC', fontFamily: 'Arial',
    }).setOrigin(0.5).setDepth(12);

    // 未解锁遮罩
    if (!b.unlocked) {
      const lock = this.add.graphics();
      lock.fillStyle(0x000000, 0.3);
      lock.fillRect(0, 0, bw, bh + 50);
      const lockIcon = this.add.text(bw / 2, bh / 2, '🔒', { fontSize: '22px' }).setOrigin(0.5).setDepth(14);
      container.add([lock, lockIcon, nameTag, themeTag, progTag]);
    } else {
      container.add([g, nameTag, themeTag, progTag]);
      container.setInteractive({ useHandCursor: true });
      container.on('pointerdown', () => {
        if (b.id === 'apt') {
          this.scene.start('ApartmentScene', { buildingId: 'apt' });
        } else {
          if (!b.completed) {
            this.showHint(`${b.name} 尚未解锁！`);
          } else {
            this.showHint(`${b.name} 已竣工 ✓`);
          }
        }
      });
      container.on('pointerover', () => {
        if (b.unlocked && !b.completed) {
          this.tweens.add({ targets: container, scaleX: 1.05, scaleY: 1.05, duration: 150, yoyo: true });
        }
      });
    }

    container.setSize(bw, bh + 50);
  }

  private showHint(text: string) {
    const existing = this.children.getByName('hint');
    if (existing) existing.destroy();
    const hint = this.add.text(240, 760, text, {
      fontSize: '15px', color: '#FFF', fontFamily: 'Arial',
      backgroundColor: '#4CAF50CC', padding: { x: 16, y: 8 },
    }).setOrigin(0.5).setName('hint').setDepth(999);
    this.tweens.add({ targets: hint, alpha: 0, y: 730, delay: 1500, duration: 500, onComplete: () => hint.destroy() });
  }

  private drawUI() {
    // 顶部栏
    const bar = this.add.graphics();
    bar.fillStyle(0xFFFFFF, 0.92);
    bar.fillRect(0, 0, 480, 48);
    bar.fillStyle(0xE8E0D0, 1);
    bar.fillRect(0, 46, 480, 2);

    const chapterNum = this.isNeighborhoodMode ? 2 : 1;
    const chapterLabel = this.isNeighborhoodMode ? '第二章 · 街区1' : '第一章 · Hanna的公寓';

    // 章节标签
    this.add.text(20, 24, chapterLabel, {
      fontSize: '15px', color: '#795548', fontFamily: 'Arial', fontStyle: 'bold',
    }).setOrigin(0, 0.5).setDepth(200);

    // 进度
    const progress = this.saveManager.getProgress();
    const total = progress.buildings.reduce((s: number, b: any) => s + b.completedFloors, 0);
    this.add.text(460, 24, `${total}/14`, {
      fontSize: '13px', color: '#AAA', fontFamily: 'Arial',
    }).setOrigin(1, 0.5).setDepth(200);

    // 底部提示
    if (!this.isNeighborhoodMode) {
      this.add.text(240, 820, '👆 点击Hanna的公寓，进入楼层选择', {
        fontSize: '12px', color: '#AAA', fontFamily: 'Arial',
      }).setOrigin(0.5).setDepth(200);
    } else {
      this.add.text(240, 820, '共10栋楼 · 第一章公寓已完成 ✓', {
        fontSize: '12px', color: '#4CAF50', fontFamily: 'Arial',
      }).setOrigin(0.5).setDepth(200);
    }
  }
}
