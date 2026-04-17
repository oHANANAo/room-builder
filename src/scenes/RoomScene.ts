import * as Phaser from 'phaser';
import type { FurnitureConfig, LevelConfig } from '../types';
import level001Data from '../config/levels/level_001.json';
import level002Data from '../config/levels/level_002.json';
import level003Data from '../config/levels/level_003.json';
import level004Data from '../config/levels/level_004.json';
import level005Data from '../config/levels/level_005.json';
import { SaveManager } from '../data/SaveManager';

const LEVELS = [level001Data, level002Data, level003Data, level004Data, level005Data];

interface PlacedFurniture {
  config: FurnitureConfig;
  graphic: Phaser.GameObjects.Graphics;
}

export let currentLevelIndex = 0;

export class RoomScene extends Phaser.Scene {
  private levelConfig!: LevelConfig;
  private placedFurniture = new Map<string, PlacedFurniture>();
  private floatingFurniture: FurnitureConfig[] = [];
  private nextQueueIndex = 0;
  private boxes: Phaser.GameObjects.Container[] = [];
  private boxStates = [true, true, true];
  private completed = false;
  private saveManager!: SaveManager;

  constructor() {
    super({ key: 'RoomScene' });
  }

  init(data: { levelIndex?: number }) {
    if (data.levelIndex !== undefined) {
      currentLevelIndex = data.levelIndex;
    }
    this.saveManager = SaveManager.getInstance();
    this.placedFurniture.clear();
    this.floatingFurniture = [];
    this.nextQueueIndex = 0;
    this.boxes = [];
    this.boxStates = [true, true, true];
    this.completed = false;
  }

  create() {
    this.loadLevel(currentLevelIndex);
    this.drawRoom();
    this.createBoxes();
    this.createUI();
  }

  private loadLevel(index: number) {
    this.levelConfig = LEVELS[index] as LevelConfig;
  }

  private drawRoom() {
    const g = this.add.graphics();
    const W = this.levelConfig.roomWidth ?? 480;
    const H = this.levelConfig.roomHeight ?? 854;
    const wallLine = this.levelConfig.wallLine ?? 540;

    // 墙面背景
    const bgColor = Phaser.Display.Color.HexStringToColor(this.levelConfig.roomBg ?? '#FFF8F0').color;
    g.fillStyle(bgColor, 1);
    g.fillRect(0, 0, W, wallLine);

    // 墙面质感
    g.fillStyle(0xFFFFFF, 0.03);
    for (let i = 0; i < 20; i++) {
      g.fillRect(i * 26, 0, 2, wallLine);
    }

    // 地面
    const floorColors = ['#C8A87A', '#D4A574', '#C0B090', '#E8D0BC', '#D0C0A8'];
    const floorColor = Phaser.Display.Color.HexStringToColor(floorColors[currentLevelIndex] ?? '#C8A87A').color;
    g.fillStyle(floorColor, 1);
    g.fillRect(0, wallLine, W, H - wallLine);

    // 地板纹理
    g.lineStyle(1, 0xB09060, 0.3);
    for (let i = 0; i < 12; i++) {
      g.lineBetween(0, wallLine + i * 28, W, wallLine + i * 28);
    }

    // 踢脚线
    g.fillStyle(0xD4C4A8, 1);
    g.fillRect(0, wallLine - 4, W, 6);

    // 窗户
    g.fillStyle(0xADD8E6, 0.6);
    g.fillRect(185, 60, 110, 90);
    g.lineStyle(2, 0xC4A46C, 1);
    g.strokeRect(185, 60, 110, 90);
    g.lineBetween(240, 60, 240, 150);
    g.lineBetween(185, 105, 295, 105);
    // 窗外蓝天
    g.fillStyle(0x87CEEB, 0.4);
    g.fillRect(187, 62, 106, 40);

    // 目标位置虚线框
    this.levelConfig.furniture.forEach((f) => {
      const tg = this.add.graphics();
      const col = Phaser.Display.Color.HexStringToColor(f.color).color;
      tg.lineStyle(1.5, col, 0.18);
      if (f.shape === 'rect') {
        tg.strokeRect(f.targetPosition.x - f.width / 2, f.targetPosition.y - f.height / 2, f.width, f.height);
      } else {
        tg.strokeCircle(f.targetPosition.x, f.targetPosition.y, Math.min(f.width, f.height) / 2);
      }
    });
  }

  private drawFurniture(g: Phaser.GameObjects.Graphics, config: FurnitureConfig, floating: boolean) {
    g.clear();
    const col = Phaser.Display.Color.HexStringToColor(config.color).color;
    const alpha = floating ? 0.88 : 1.0;

    if (config.shape === 'rect') {
      // 主体
      g.fillStyle(col, alpha);
      g.fillRoundedRect(-config.width / 2, -config.height / 2, config.width, config.height, 6);
      // 高光
      g.fillStyle(0xFFFFFF, floating ? 0.15 : 0.28);
      g.fillRoundedRect(-config.width / 2 + 4, -config.height / 2 + 4, config.width - 8, config.height * 0.28, 4);
      // 阴影
      g.fillStyle(0x000000, floating ? 0.1 : 0.18);
      g.fillRoundedRect(-config.width / 2 + 4, config.height / 2 - config.height * 0.32, config.width - 8, config.height * 0.24, 4);
    } else {
      g.fillStyle(col, alpha);
      g.fillCircle(0, 0, config.width / 2);
      g.fillStyle(0xFFFFFF, floating ? 0.2 : 0.35);
      g.fillCircle(-config.width * 0.1, -config.height * 0.1, config.width * 0.22);
    }
  }

  private createBoxes() {
    this.levelConfig.cardboardBoxPositions.forEach((pos, i) => {
      const box = this.add.container(pos.x, pos.y);
      const bg = this.add.graphics();
      bg.fillStyle(0x8B5A2B, 1);
      bg.fillRoundedRect(-28, -28, 56, 56, 4);
      bg.lineStyle(2, 0xD2B48C, 0.8);
      bg.lineBetween(-28, 0, 28, 0);
      bg.lineBetween(0, -28, 0, 28);

      const label = this.add.text(0, 0, '开箱', {
        fontSize: '11px', color: '#F5DEB3', fontFamily: 'Arial',
      }).setOrigin(0.5);

      box.add([bg, label]);
      box.setSize(56, 56);
      box.setInteractive({ useHandCursor: true });
      box.on('pointerdown', () => { if (!this.completed) this.tryOpenBox(i); });
      box.on('pointerover', () => {
        if (this.boxStates[i] && !this.completed) {
          this.tweens.add({ targets: box, scaleX: 1.1, scaleY: 1.1, duration: 120, yoyo: true });
        }
      });
      this.boxes.push(box);
    });
  }

  private tryOpenBox(boxIndex: number) {
    if (this.floatingFurniture.length >= 5) {
      this.cameras.main.shake(200, 0.005);
      this.showHint('家具满了，先放好一件！');
      return;
    }
    if (this.nextQueueIndex >= this.levelConfig.furnitureQueue.length) {
      this.showHint('家具已全部发放！');
      return;
    }

    const fid = this.levelConfig.furnitureQueue[this.nextQueueIndex];
    const fc = this.levelConfig.furniture.find(f => f.id === fid)!;
    this.spawnFurniture(fc, this.levelConfig.cardboardBoxPositions[boxIndex]);
    this.nextQueueIndex++;

    this.boxStates[boxIndex] = false;
    this.boxes[boxIndex].setAlpha(0.5);
    this.boxes[boxIndex].removeInteractive();

    this.time.delayedCall(800, () => {
      if (this.completed) return;
      this.boxStates = [true, true, true];
      this.boxes.forEach((b, i) => {
        b.setAlpha(1);
        b.setInteractive({ useHandCursor: true });
        this.tweens.add({ targets: b, scaleX: 1.15, scaleY: 1.15, duration: 150, yoyo: true });
      });
    });
  }

  private spawnFurniture(config: FurnitureConfig, spawnPos: { x: number; y: number }) {
    this.floatingFurniture.push(config);
    const container = this.add.container(spawnPos.x, spawnPos.y);
    const graphic = this.add.graphics();
    this.drawFurniture(graphic, config, true);

    const label = this.add.text(0, config.height / 2 + 10, config.name, {
      fontSize: '11px', color: '#333', fontFamily: 'Arial',
    }).setOrigin(0.5);

    container.add([graphic, label]);
    container.setSize(config.width, config.height + 20);
    container.setDepth(100);
    container.setScale(0.1);
    this.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 300, ease: 'Back.easeOut' });
    container.setInteractive({ draggable: true, useHandCursor: true });

    this.input.on('dragstart', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
      if (obj === container) {
        container.setDepth(200);
        this.tweens.add({ targets: container, scaleX: 1.1, scaleY: 1.1, duration: 100 });
      }
    });
    this.input.on('drag', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject, dx: number, dy: number) => {
      if (obj === container) (obj as Phaser.GameObjects.Container).setPosition(dx, dy);
    });
    this.input.on('dragend', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
      if (obj === container) {
        this.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 100 });
        this.tryPlaceFurniture(container, config);
      }
    });
  }

  private tryPlaceFurniture(container: Phaser.GameObjects.Container, config: FurnitureConfig) {
    if (config.parentId) {
      if (!this.placedFurniture.has(config.parentId)) {
        this.showHint(`需要先放 ${this.getFurnitureName(config.parentId)}！`);
        this.bounceBack(container);
        return;
      }
    }
    const dx = container.x - config.targetPosition.x;
    const dy = container.y - config.targetPosition.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const snap = Math.max(config.width, config.height) * 0.55;
    if (dist < snap) {
      this.placeFurniture(container, config);
    } else {
      this.bounceBack(container);
    }
  }

  private placeFurniture(container: Phaser.GameObjects.Container, config: FurnitureConfig) {
    this.tweens.add({
      targets: container,
      x: config.targetPosition.x,
      y: config.targetPosition.y,
      duration: 200,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.floatingFurniture = this.floatingFurniture.filter(f => f.id !== config.id);
        container.removeFromDisplayList();
        const pg = this.add.graphics();
        this.drawFurniture(pg, config, false);
        pg.setPosition(config.targetPosition.x, config.targetPosition.y);
        pg.setDepth(50);
        this.placedFurniture.set(config.id, { config, graphic: pg });
        this.updateProgressUI();
        if (this.placedFurniture.size === this.levelConfig.furniture.length) this.onLevelComplete();
      },
    });
  }

  private bounceBack(c: Phaser.GameObjects.Container) {
    this.tweens.add({ targets: c, scaleX: 0.85, scaleY: 0.85, duration: 100, yoyo: true });
  }

  private showHint(text: string) {
    const existing = this.children.getByName('hint');
    if (existing) existing.destroy();
    const hint = this.add.text(240, 100, text, {
      fontSize: '16px', color: '#FFF', fontFamily: 'Arial',
      backgroundColor: '#000000AA', padding: { x: 16, y: 8 },
    }).setOrigin(0.5).setName('hint').setDepth(999);
    this.tweens.add({ targets: hint, alpha: 0, y: 80, delay: 1500, duration: 500, onComplete: () => hint.destroy() });
  }

  private getFurnitureName(id: string) {
    return this.levelConfig.furniture.find(f => f.id === id)?.name ?? id;
  }

  private updateProgressUI() {
    const lbl = this.children.getByName('progressLabel') as Phaser.GameObjects.Text;
    if (lbl) lbl.setText(`进度：${this.placedFurniture.size}/${this.levelConfig.furniture.length} 件家具`);
  }

  private onLevelComplete() {
    this.completed = true;
    this.saveManager.completeLevel(currentLevelIndex);

    // 星星
    const cx = 240, cy = 380;
    for (let i = 0; i < 20; i++) {
      const star = this.add.graphics();
      star.fillStyle(0xFFD700, 1);
      star.fillCircle(0, 0, Phaser.Math.Between(4, 8));
      star.setPosition(cx, cy).setDepth(500);
      const angle = (i / 20) * Math.PI * 2;
      const dist = Phaser.Math.Between(80, 180);
      this.tweens.add({
        targets: star,
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        alpha: 0, scale: 0,
        duration: 800 + i * 30, delay: i * 30,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      });
    }

    this.time.delayedCall(600, () => {
      const txt = this.add.text(cx, cy, '🎉 装修完成！', {
        fontSize: '28px', color: '#FFD700', fontFamily: 'Arial', fontStyle: 'bold',
      }).setOrigin(0.5).setDepth(600);
      this.tweens.add({ targets: txt, scaleX: 1, scaleY: 1, duration: 400, ease: 'Back.easeOut' });

      const nextLabel = currentLevelIndex < 4
        ? `→ ${currentLevelIndex + 2}F 解锁！`
        : '🎊 Hanna的公寓全部竣工！';

      this.time.delayedCall(1000, () => {
        this.add.text(cx, cy + 50, nextLabel, {
          fontSize: '18px', color: '#FFF', fontFamily: 'Arial',
        }).setOrigin(0.5).setDepth(601);

        // 继续按钮（水平居中，紧接"装修完成"文下方）
        const btnBg = this.add.graphics();
        btnBg.fillStyle(0xFFD700, 1);
        btnBg.fillRoundedRect(-80, 0, 160, 44, 22);
        const btnTxt = this.add.text(0, 22, currentLevelIndex < 4 ? '▶ 下一关' : '🏠 返回城区', {
          fontSize: '15px', color: '#333', fontFamily: 'Arial', fontStyle: 'bold',
        }).setOrigin(0.5);
        const btn = this.add.container(cx, cy + 90, [btnBg, btnTxt]).setDepth(602);
        btn.setSize(160, 44).setInteractive({ useHandCursor: true });
        btn.on('pointerdown', () => {
          if (currentLevelIndex < 4) {
            currentLevelIndex++;
            this.scene.restart({ levelIndex: currentLevelIndex });
          } else {
            this.scene.start('CityViewScene');
          }
        });
      });

      this.time.delayedCall(7000, () => {
        if (currentLevelIndex < 4) {
          currentLevelIndex++;
          this.scene.restart({ levelIndex: currentLevelIndex });
        } else {
          this.scene.start('CityViewScene');
        }
      });
    });
  }

  private createUI() {
    const bar = this.add.graphics();
    bar.fillStyle(0x000000, 0.3);
    bar.fillRoundedRect(16, 14, 448, 28, 14);

    const label = this.add.text(240, 28, this.levelConfig.levelName, {
      fontSize: '15px', color: '#FFF', fontFamily: 'Arial',
    }).setOrigin(0.5).setDepth(300);

    const progressLabel = this.add.text(240, 56, `进度：${this.placedFurniture.size}/${this.levelConfig.furniture.length} 件家具`, {
      fontSize: '12px', color: '#AAA', fontFamily: 'Arial',
    }).setOrigin(0.5).setDepth(300);
    progressLabel.setName('progressLabel');

    // 返回楼层按钮
    const backBg = this.add.graphics();
    backBg.fillStyle(0xFFFFFF, 0.2);
    backBg.fillRoundedRect(0, 0, 60, 28, 8);
    const backTxt = this.add.text(30, 14, '← 楼层', {
      fontSize: '12px', color: '#FFF', fontFamily: 'Arial',
    }).setOrigin(0.5);
    const backBtn = this.add.container(16, 52, [backBg, backTxt]);
    backBtn.setSize(60, 28).setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => this.scene.start('ApartmentScene', { buildingId: 'apt' }));

    // ── 返回主界面按钮（顶部左侧） ──
    const homeBg = this.add.graphics();
    homeBg.fillStyle(0x333333, 0.85);
    homeBg.fillRoundedRect(0, 0, 72, 26, 6);
    const homeTxt = this.add.text(36, 13, '🏠 主界面', {
      fontSize: '11px', color: '#FFF', fontFamily: 'Arial',
    }).setOrigin(0.5);
    const homeBtn = this.add.container(18, 80, [homeBg, homeTxt]).setDepth(500);
    homeBtn.setSize(72, 26).setInteractive(new Phaser.Geom.Rectangle(0, 0, 72, 26), Phaser.Geom.Rectangle.Contains);
    homeBtn.on('pointerdown', () => this.scene.start('MainMenuScene'));
    homeBtn.on('pointerover', () => homeBg.clear().fillStyle(0x555555, 0.9).fillRoundedRect(0, 0, 72, 26, 6));
    homeBtn.on('pointerout', () => homeBg.clear().fillStyle(0x333333, 0.85).fillRoundedRect(0, 0, 72, 26, 6));

    // ── GM 一键完成按钮（底部左下角，避免与 UI 条重叠） ──
    const gmBg = this.add.graphics();
    gmBg.fillStyle(0x9C27B0, 0.85);
    gmBg.fillRoundedRect(0, 0, 88, 26, 6);
    const gmTxt = this.add.text(44, 13, '⚡ GM完成', {
      fontSize: '11px', color: '#FFF', fontFamily: 'Arial',
    }).setOrigin(0.5);
    const gmBtn = this.add.container(18, 114, [gmBg, gmTxt]).setDepth(500);
    gmBtn.setSize(88, 26).setInteractive(new Phaser.Geom.Rectangle(0, 0, 88, 26), Phaser.Geom.Rectangle.Contains);
    gmBtn.on('pointerdown', () => this.gmCompleteAll());
    gmBtn.on('pointerover', () => {
      gmBg.clear().fillStyle(0x7B1FA2, 0.95).fillRoundedRect(0, 0, 88, 26, 6);
      this.showHint('⚡ GM：跳过验证，直接完成本关');
    });
    gmBtn.on('pointerout', () => {
      gmBg.clear().fillStyle(0x9C27B0, 0.85).fillRoundedRect(0, 0, 88, 26, 6);
      const h = this.children.getByName('hint');
      if (h) { h.destroy(); }
    });

    if (this.levelConfig.furniture.some(f => f.parentId)) {
      this.add.text(240, (this.levelConfig.roomHeight ?? 854) - 20, '💡 部分家具需要先放其他家具', {
        fontSize: '11px', color: '#CCC', fontFamily: 'Arial',
      }).setOrigin(0.5).setDepth(300);
    }
  }

  // ── GM：一键完成所有家具 ──
  private gmCompleteAll() {
    const remaining = this.levelConfig.furniture.filter(f => !this.placedFurniture.has(f.id));
    if (remaining.length === 0) {
      this.showHint('本关已全部完成！');
      return;
    }
    // 忽略依赖链，直接全部放置到目标位置
    remaining.forEach((f, i) => {
      this.time.delayedCall(i * 80, () => {
        const pg = this.add.graphics();
        this.drawFurniture(pg, f, false);
        pg.setPosition(f.targetPosition.x, f.targetPosition.y);
        pg.setDepth(50);
        this.placedFurniture.set(f.id, { config: f, graphic: pg });
        this.updateProgressUI();
        if (this.placedFurniture.size === this.levelConfig.furniture.length) {
          this.time.delayedCall(200, () => this.onLevelComplete());
        }
      });
    });
    this.showHint(`⚡ GM完成！${remaining.length} 件家具已放置`);
  }
}
