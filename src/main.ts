import * as Phaser from 'phaser';
import { MainMenuScene } from './scenes/MainMenuScene';
import { CityViewScene } from './scenes/CityViewScene';
import { ApartmentScene } from './scenes/ApartmentScene';
import { RoomScene } from './scenes/RoomScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 480,
  height: 854,
  backgroundColor: '#1a1a2e',
  parent: 'game-container',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [MainMenuScene, CityViewScene, ApartmentScene, RoomScene],
};

new Phaser.Game(config);
