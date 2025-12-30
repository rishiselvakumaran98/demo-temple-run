import * as THREE from 'three';
import { GAME_CONFIG } from '../utils/constants.js';
import Player from './Player.js';
import PathManager from './PathManager.js';
import InputHandler from './InputHandler.js';
import PathSegmentPool from './PathSegmentPool.js';
import ObstaclePool from './ObstaclePool.js';
import CoinManager from './CoinManager.js';

class Game {
  constructor() {
    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(GAME_CONFIG.BG_COLOR);
    this.scene.fog = new THREE.Fog(GAME_CONFIG.BG_COLOR, 300, 1000);

    // Camera setup
    this.camera = new THREE.PerspectiveCamera(
      GAME_CONFIG.FOV,
      window.innerWidth / window.innerHeight,
      GAME_CONFIG.NEAR,
      GAME_CONFIG.FAR
    );
    this.camera.position.set(0, GAME_CONFIG.CAMERA_HEIGHT, GAME_CONFIG.CAMERA_DISTANCE);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    document.body.appendChild(this.renderer.domElement);

    // Lighting
    this.setupLighting();

    // Game state
    this.isGameOver = false;
    this.isLoading = true;
    this.distance = 0;
    this.startTime = 0;
    this.score = 0;

    // Game objects
    this.player = null;
    this.pathManager = null;
    this.inputHandler = null;
    this.segmentPool = null;
    this.obstaclePool = null;
    this.coinManager = null;

    // Clock for delta time
    this.clock = new THREE.Clock();

    // Event listeners
    window.addEventListener('resize', () => this.onWindowResize());

    // Show loading screen
    this.showLoadingScreen();
  }

  setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    // Directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 50, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    this.scene.add(directionalLight);
  }

  showLoadingScreen() {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loadingScreen';
    loadingDiv.innerHTML = `
      <div style="
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 1000;
      ">
        <h1 style="color: #fff; font-family: Arial, sans-serif; font-size: 48px; margin-bottom: 20px;">
          🏃 Endless Runner
        </h1>
        <div style="
          width: 200px;
          height: 4px;
          background: rgba(255,255,255,0.2);
          border-radius: 2px;
          overflow: hidden;
        ">
          <div id="loadingBar" style="
            width: 0%;
            height: 100%;
            background: linear-gradient(90deg, #4CAF50, #8BC34A);
            transition: width 0.3s ease;
          "></div>
        </div>
        <p style="color: rgba(255,255,255,0.7); font-family: Arial, sans-serif; margin-top: 15px;">
          Loading assets...
        </p>
      </div>
    `;
    document.body.appendChild(loadingDiv);
  }

  hideLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
      loadingScreen.style.opacity = '0';
      loadingScreen.style.transition = 'opacity 0.5s ease';
      setTimeout(() => loadingScreen.remove(), 500);
    }
  }

  init() {
    // Initialize pools
    this.segmentPool = new PathSegmentPool(this.scene, 20);
    this.obstaclePool = new ObstaclePool(this.scene, 30);

    // Initialize coin manager
    this.coinManager = new CoinManager(this.scene);
    this.coinManager.loadCoinModel().then(() => {
      console.log('💰 Coin system ready');
    });

    // Initialize player with callback for when loading is complete
    this.player = new Player(this.scene, () => this.onPlayerLoaded());

    // Initialize path manager
    this.pathManager = new PathManager(this.scene, this.segmentPool, this.obstaclePool);

    // Initialize input handler
    this.inputHandler = new InputHandler(this.player);

    // Reset game state
    this.isGameOver = false;
    this.distance = 0;
    this.startTime = Date.now();
    this.score = 0;
    this.updateScoreUI();
  }

  updateScoreUI() {
    const scoreElement = document.getElementById('score');
    if (scoreElement) {
      scoreElement.textContent = `Score: ${this.score}`;
    }
  }

  onPlayerLoaded() {
    console.log('Player loaded, starting game...');
    this.isLoading = false;
    this.hideLoadingScreen();
  }

  start() {
    this.init();
    this.gameLoop();
  }

  gameLoop = () => {
    // Always render the scene
    this.renderer.render(this.scene, this.camera);

    // Only update game logic when not loading and not game over
    if (!this.isLoading && !this.isGameOver) {
      const deltaTime = this.clock.getDelta();
      this.update(deltaTime);
      this.checkCollisions();
      this.updateCamera();
    }

    requestAnimationFrame(this.gameLoop);
  }

  update(deltaTime) {
    // Clamp deltaTime to prevent large jumps
    const dt = Math.min(deltaTime, 0.016); // Max 60 FPS

    // Update player
    this.player.update(dt);
    this.inputHandler.update();

    // Update path
    this.pathManager.update(this.player.mesh.position.z);

    // Update coins
    if (this.coinManager) {
      this.coinManager.update(dt, this.player.mesh.position.z);
    }

    // Update distance
    this.distance = Math.floor(this.player.mesh.position.z / 10);

    // Recycle obstacles behind the player
    const obstaclesCopy = [...this.obstaclePool.activeObstacles];
    for (const obstacle of obstaclesCopy) {
      if (obstacle.position.z < this.player.mesh.position.z - 100) {
        this.obstaclePool.recycleObstacle(obstacle);
      }
    }
  }

  checkCollisions() {
    const playerBounds = this.player.getBounds();

    // Check obstacle collisions
    for (const obstacle of this.obstaclePool.activeObstacles) {
      const obstacleBounds = this.obstaclePool.getBounds(obstacle);

      if (this.isAABBColliding(playerBounds, obstacleBounds)) {
        this.gameOver();
        return;
      }
    }

    // Check coin collisions
    if (this.coinManager) {
      const coinIndex = this.coinManager.checkCollision({
        x: this.player.mesh.position.x,
        y: this.player.mesh.position.y + 1,
        z: this.player.mesh.position.z
      });
      
      if (coinIndex !== null) {
        this.score += 10;
        this.updateScoreUI();
        console.log(`💰 Coin collected! Score: ${this.score}`);
      }
    }
  }

  isAABBColliding(box1, box2) {
    return (
      box1.minX < box2.maxX &&
      box1.maxX > box2.minX &&
      box1.minY < box2.maxY &&
      box1.maxY > box2.minY &&
      box1.minZ < box2.maxZ &&
      box1.maxZ > box2.minZ
    );
  }

  updateCamera() {
    if (!this.player || !this.player.mesh) return;
    
    const targetCameraX = this.player.mesh.position.x * 0.5;
    const targetCameraZ = this.player.mesh.position.z - GAME_CONFIG.CAMERA_DISTANCE;

    this.camera.position.x += (targetCameraX - this.camera.position.x) * GAME_CONFIG.CAMERA_LERP_SPEED;
    this.camera.position.z += (targetCameraZ - this.camera.position.z) * GAME_CONFIG.CAMERA_LERP_SPEED;

    // Look directly at the player with slight upward offset
    const lookAtY = this.player.mesh.position.y + 2;
    this.camera.lookAt(this.player.mesh.position.x, lookAtY, this.player.mesh.position.z);
  }

  gameOver() {
    this.isGameOver = true;
    this.showGameOverUI();
  }

  showGameOverUI() {
    const gameOverDiv = document.createElement('div');
    gameOverDiv.id = 'gameOverUI';
    gameOverDiv.innerHTML = `
      <div style="text-align: center; color: white; font-size: 48px; padding: 20px;">
        <h1>GAME OVER</h1>
        <p style="font-size: 32px; margin: 20px 0;">Distance: ${this.distance}</p>
        <button id="restartBtn" style="padding: 20px 40px; font-size: 24px; cursor: pointer; background: #4CAF50; color: white; border: none; border-radius: 5px;">
          Restart
        </button>
      </div>
    `;
    document.body.appendChild(gameOverDiv);

    document.getElementById('restartBtn').addEventListener('click', () => {
      gameOverDiv.remove();
      this.restart();
    });
  }

  restart() {
    // Reset player
    this.player.reset();

    // Reset path and obstacles
    this.pathManager.recycleAll();
    this.obstaclePool.recycleAll();
    this.pathManager.initializeInitialPath();

    // Reset coins
    if (this.coinManager) {
      this.coinManager.recycleAll();
    }

    // Reset game state
    this.isGameOver = false;
    this.distance = 0;
    this.startTime = Date.now();
    this.score = 0;
    this.updateScoreUI();
  }

  onWindowResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
}

export default Game;