import { GAME_CONFIG, LANES } from '../utils/constants.js';
import * as THREE from 'three';

class ObstaclePool {
  constructor(scene, initialSize = 30) {
    this.scene = scene;
    this.pool = [];
    this.activeObstacles = [];
    this.initialSize = initialSize;
    this.initializePool();
  }

  initializePool() {
    for (let i = 0; i < this.initialSize; i++) {
      const obstacle = this.createObstacle();
      this.pool.push(obstacle);
    }
  }

  createObstacle() {
    // Randomly choose obstacle type: ground (jump over), tall (jump over), or overhead (slide under)
    const rand = Math.random();
    let height, yPosition, color, obstacleType;
    
    if (rand < 0.33) {
      // Ground obstacle - requires jump
      height = GAME_CONFIG.OBSTACLE_HEIGHT_SHORT;
      yPosition = height / 2;
      color = 0xFF4500; // Orange-red
      obstacleType = 'ground';
    } else if (rand < 0.66) {
      // Tall obstacle - requires jump
      height = GAME_CONFIG.OBSTACLE_HEIGHT_TALL;
      yPosition = height / 2;
      color = 0xFF4500; // Orange-red
      obstacleType = 'tall';
    } else {
      // Overhead barrier - requires slide
      height = GAME_CONFIG.OBSTACLE_HEIGHT_OVERHEAD;
      yPosition = GAME_CONFIG.OBSTACLE_OVERHEAD_Y_POSITION;
      color = 0xFFD700; // Gold color to distinguish from jump obstacles
      obstacleType = 'overhead';
    }

    const geometry = new THREE.BoxGeometry(
      GAME_CONFIG.OBSTACLE_WIDTH,
      height,
      GAME_CONFIG.OBSTACLE_DEPTH
    );
    const material = new THREE.MeshPhongMaterial({ color });
    const obstacle = new THREE.Mesh(geometry, material);
    obstacle.castShadow = true;
    obstacle.receiveShadow = true;
    obstacle.visible = false;
    obstacle.isActive = false;
    obstacle.height = height;
    obstacle.yPosition = yPosition;
    obstacle.obstacleType = obstacleType;
    this.scene.add(obstacle);
    return obstacle;
  }

  getObstacle(lane, zPosition) {
    let obstacle;
    if (this.pool.length > 0) {
      obstacle = this.pool.pop();
    } else {
      obstacle = this.createObstacle();
    }

    // Position the obstacle (use stored yPosition for overhead barriers)
    obstacle.position.set(
      LANES[lane],
      obstacle.yPosition,
      zPosition
    );
    obstacle.visible = true;
    obstacle.isActive = true;
    this.activeObstacles.push(obstacle);
    return obstacle;
  }

  recycleObstacle(obstacle) {
    obstacle.visible = false;
    obstacle.isActive = false;
    const index = this.activeObstacles.indexOf(obstacle);
    if (index > -1) {
      this.activeObstacles.splice(index, 1);
    }
    this.pool.push(obstacle);
  }

  recycleAll() {
    while (this.activeObstacles.length > 0) {
      this.recycleObstacle(this.activeObstacles[0]);
    }
  }

  // Get bounding box for collision detection
  getBounds(obstacle) {
    return {
      minX: obstacle.position.x - GAME_CONFIG.OBSTACLE_WIDTH / 2,
      maxX: obstacle.position.x + GAME_CONFIG.OBSTACLE_WIDTH / 2,
      minY: obstacle.position.y - obstacle.height / 2,
      maxY: obstacle.position.y + obstacle.height / 2,
      minZ: obstacle.position.z - GAME_CONFIG.OBSTACLE_DEPTH / 2,
      maxZ: obstacle.position.z + GAME_CONFIG.OBSTACLE_DEPTH / 2,
      type: obstacle.obstacleType,
    };
  }

  getActiveCount() {
    return this.activeObstacles.length;
  }
}

export default ObstaclePool;