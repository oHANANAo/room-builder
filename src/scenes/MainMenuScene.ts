import * as Phaser from 'phaser';
import { SaveManager } from '../data/SaveManager';

export class MainMenuScene extends Phaser.Scene {
  private saveManager!: SaveManager;

  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create() {
    this.saveManager = SaveManager.getInstance();

    // 背景
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, 480, 854);

    // 装饰圆
    const circle1 = this.add.graphics();
    circle1.lineStyle(2, 0xFFD700, 0.15);
    circle1.strokeCircle(120, 200, 180);
    circle1.strokeCircle(380, 650, 120);

    // 游戏标题
    const title = this.add.text(240, 200, 'Room Builder', {
      fontSize: '44px',
      color: '#FFD700',
      fontFamily: 'Georgia',
      fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(100);

    this.tweens.add({
      targets: title,
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const subtitle = this.add.text(240, 260, '家具布置益智游戏', {
      fontSize: '18px',
      color: '#B0C4DE',
      fontFamily: 'Arial',
    }).setOrigin(0.5);

    // 装饰图标
    const iconBed = this.add.text(140, 360, '🛏️', { fontSize: '50px' }).setOrigin(0.5);
    const iconSofa = this.add.text(240, 360, '🛋️', { fontSize: '50px' }).setOrigin(0.5);
    const iconLamp = this.add.text(340, 360, '💡', { fontSize: '50px' }).setOrigin(0.5);
    [iconBed, iconSofa, iconLamp].forEach((icon, i) => {
      this.tweens.add({
        targets: icon,
        y: icon.y - 8,
        duration: 800 + i * 200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // 读取进度
    const progress = this.saveManager.getProgress();
    const totalCompleted = progress.completedLevels.length;

    // 继续游戏（显示进度）
    if (totalCompleted > 0) {
      this.add.text(240, 440, `已通关 ${totalCompleted} / 5 关`, {
        fontSize: '13px', color: '#87CEEB', fontFamily: 'Arial',
      }).setOrigin(0.5);
    }

    // 开始 / 继续按钮
    this.createButton(240, 490, '🎮  开始游戏', () => {
      this.scene.start('CityViewScene');
    });

    if (totalCompleted > 0) {
      this.createButton(240, 560, '📂  继续游戏', () => {
        this.scene.start('CityViewScene');
      }, 0x2E4A7D);
    }

    // ── GM 重置进度按钮 ──
    const gmBg = this.add.graphics();
    gmBg.fillStyle(0x9C27B0, 0.8);
    gmBg.fillRoundedRect(-90, 0, 180, 36, 18);
    const gmLabel = this.add.text(0, 0, '⚡ GM 重置进度', {
      fontSize: '14px', color: '#FFF', fontFamily: 'Arial',
    }).setOrigin(0.5);
    const gmBtn = this.add.container(240, 640, [gmBg, gmLabel]).setDepth(100);
    gmBtn.setSize(180, 36).setInteractive({ useHandCursor: true });
    gmBtn.on('pointerover', () => {
      gmBg.clear().fillStyle(0x7B1FA2, 0.95).fillRoundedRect(-90, 0, 180, 36, 18);
      this.showHint('⚡ 清除所有存档，回到初始状态', 0x9C27B0);
    });
    gmBtn.on('pointerout', () => {
      gmBg.clear().fillStyle(0x9C27B0, 0.8).fillRoundedRect(-90, 0, 180, 36, 18);
      this.dismissHint();
    });
    gmBtn.on('pointerdown', () => {
      this.saveManager.reset();
      this.scene.restart();
    });

    // 版权信息
    this.add.text(240, 800, 'v0.1 MVP  ·  Phaser.js + TypeScript', {
      fontSize: '11px', color: '#555577', fontFamily: 'Arial',
    }).setOrigin(0.5);
  }

  private showHint(text: string, color = 0x000000) {
    this.dismissHint();
    const bg = this.add.graphics();
    bg.fillStyle(color, 0.9);
    bg.fillRoundedRect(240 - 130, 680 - 18, 260, 36, 10);
    const hint = this.add.text(240, 680, text, {
      fontSize: '12px', color: '#FFF', fontFamily: 'Arial',
    }).setOrigin(0.5).setDepth(999).setName('gmHint');
  }

  private dismissHint() {
    const h = this.children.getByName('gmHint');
    if (h) h.destroy();
    const hg = this.children.getByName('gmHintBg');
    if (hg) hg.destroy();
  }

  private createButton(
    x: number,
    y: number,
    text: string,
    onClick: () => void,
    color = 0xFFD700
  ): Phaser.GameObjects.Container {
    const btn = this.add.container(x, y).setDepth(100);

    const bg = this.add.graphics();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-110, -28, 220, 56, 28);
    bg.fillStyle(0xFFFFFF, 0.2);
    bg.fillRoundedRect(-106, -24, 212, 22, 22);

    const label = this.add.text(0, 0, text, {
      fontSize: '18px', color: '#1a1a2e', fontFamily: 'Arial', fontStyle: 'bold',
    }).setOrigin(0.5);

    btn.add([bg, label]);
    btn.setSize(220, 56).setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => {
      this.tweens.add({ targets: btn, scaleX: 1.06, scaleY: 1.06, duration: 100 });
    });
    btn.on('pointerout', () => {
      this.tweens.add({ targets: btn, scaleX: 1, scaleY: 1, duration: 100 });
    });
    btn.on('pointerdown', onClick);

    return btn;
  }
}
