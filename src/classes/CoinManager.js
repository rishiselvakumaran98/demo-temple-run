import { GAME_CONFIG, LANES } from '../utils/constants.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

class CoinManager {
  constructor(scene) {
    this.scene = scene;
    this.instancedMesh = null;
    this.maxCoins = 200; // Maximum number of coins that can exist
    this.coins = []; // Track each coin's state
    this.coinGeometry = null;
    this.coinMaterial = null;
    this.isLoaded = false;
    this.spawnPatterns = [
      { type: 'line', count: 5, spacing: 3 },
      { type: 'zigzag', count: 6, spacing: 4 },
      { type: 'triple', count: 3, spacing: 0 }, // All 3 lanes at same Z
    ];
    this.nextSpawnZ = 20; // Start spawning close to player
    this.spawnInterval = 40; // Distance between coin patterns
    
    // Temporary matrix for updates
    this.tempMatrix = new THREE.Matrix4();
    this.tempPosition = new THREE.Vector3();
    this.tempQuaternion = new THREE.Quaternion();
    this.tempScale = new THREE.Vector3(2, 2, 2); // Increase scale for visibility
  }

  async loadCoinModel() {
    const loader = new GLTFLoader();
    
    return new Promise((resolve, reject) => {
      loader.load(
        '/assets/models/Coin.glb',
        (gltf) => {
          console.log('✅ Coin model loaded successfully');
          
          // Extract geometry and material from the loaded model
          let coinMesh = null;
          gltf.scene.traverse((child) => {
            if (child.isMesh && !coinMesh) {
              coinMesh = child;
            }
          });

          if (coinMesh) {
            this.coinGeometry = coinMesh.geometry;
            this.coinMaterial = coinMesh.material.clone();
            this.coinMaterial.color.setHex(0xFFD700); // Gold color
            this.coinMaterial.emissive = new THREE.Color(0x664400);
            this.coinMaterial.metalness = 0.8;
            this.coinMaterial.roughness = 0.2;
          } else {
            // Fallback to cylinder geometry if model doesn't have mesh
            console.log('⚠️ No mesh found in coin.glb, using fallback geometry');
            this.coinGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16);
            this.coinMaterial = new THREE.MeshPhongMaterial({
              color: 0xFFD700,
              emissive: 0x664400,
              shininess: 100
            });
          }

          // Create InstancedMesh
          this.instancedMesh = new THREE.InstancedMesh(
            this.coinGeometry,
            this.coinMaterial,
            this.maxCoins
          );
          this.instancedMesh.castShadow = true;
          this.instancedMesh.receiveShadow = true;
          this.scene.add(this.instancedMesh);

          // Initialize all coins as inactive (far away)
          for (let i = 0; i < this.maxCoins; i++) {
            this.coins.push({
              active: false,
              position: new THREE.Vector3(0, -1000, 0), // Hide far below
              rotation: 0,
              lane: 0,
            });
            
            // Set initial matrix (hidden)
            this.tempMatrix.makeTranslation(0, -1000, 0);
            this.instancedMesh.setMatrixAt(i, this.tempMatrix);
          }
          this.instancedMesh.instanceMatrix.needsUpdate = true;

          this.isLoaded = true;
          resolve();
        },
        (progress) => {
          const percent = (progress.loaded / progress.total * 100).toFixed(0);
          console.log(`💰 Loading coin.glb... ${percent}%`);
        },
        (error) => {
          console.error('❌ Error loading coin model:', error);
          // Create fallback anyway
          this.coinGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16);
          this.coinMaterial = new THREE.MeshPhongMaterial({
            color: 0xFFD700,
            emissive: 0x664400,
            shininess: 100
          });
          
          this.instancedMesh = new THREE.InstancedMesh(
            this.coinGeometry,
            this.coinMaterial,
            this.maxCoins
          );
          this.instancedMesh.castShadow = true;
          this.scene.add(this.instancedMesh);

          for (let i = 0; i < this.maxCoins; i++) {
            this.coins.push({
              active: false,
              position: new THREE.Vector3(0, -1000, 0),
              rotation: 0,
              lane: 0,
            });
            this.tempMatrix.makeTranslation(0, -1000, 0);
            this.instancedMesh.setMatrixAt(i, this.tempMatrix);
          }
          this.instancedMesh.instanceMatrix.needsUpdate = true;
          this.isLoaded = true;
          resolve();
        }
      );
    });
  }

  spawnPattern(zPosition) {
    // Choose random pattern
    const pattern = this.spawnPatterns[Math.floor(Math.random() * this.spawnPatterns.length)];
    console.log(`💰 Spawning ${pattern.type} coin pattern at Z=${zPosition}`);
    
    if (pattern.type === 'line') {
      // Single lane, line of coins
      const lane = Math.floor(Math.random() * GAME_CONFIG.LANE_COUNT);
      for (let i = 0; i < pattern.count; i++) {
        this.spawnCoin(lane, zPosition + i * pattern.spacing);
      }
    } else if (pattern.type === 'zigzag') {
      // Alternating lanes
      let lane = Math.floor(Math.random() * GAME_CONFIG.LANE_COUNT);
      for (let i = 0; i < pattern.count; i++) {
        this.spawnCoin(lane, zPosition + i * pattern.spacing);
        // Switch lanes (0->1->2->1->0...)
        if (lane === 1) {
          lane = Math.random() > 0.5 ? 0 : 2;
        } else {
          lane = 1;
        }
      }
    } else if (pattern.type === 'triple') {
      // All 3 lanes at once
      for (let lane = 0; lane < GAME_CONFIG.LANE_COUNT; lane++) {
        this.spawnCoin(lane, zPosition);
      }
    }
  }

  spawnCoin(lane, zPosition) {
    // Find an inactive coin to reuse
    const coinIndex = this.coins.findIndex(c => !c.active);
    if (coinIndex === -1) return; // No available coins

    const coin = this.coins[coinIndex];
    coin.active = true;
    coin.position.set(LANES[lane], 2, zPosition); // Hover at y=2
    coin.rotation = Math.random() * Math.PI * 2; // Random starting rotation
    coin.lane = lane;

    // Update instance matrix
    this.updateCoinMatrix(coinIndex);
  }

  updateCoinMatrix(index) {
    const coin = this.coins[index];
    
    this.tempPosition.copy(coin.position);
    this.tempQuaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), coin.rotation);
    
    this.tempMatrix.compose(this.tempPosition, this.tempQuaternion, this.tempScale);
    this.instancedMesh.setMatrixAt(index, this.tempMatrix);
    this.instancedMesh.instanceMatrix.needsUpdate = true;
  }

  update(deltaTime, playerZPosition) {
    if (!this.isLoaded) return;

    // Spawn new patterns ahead of player
    while (this.nextSpawnZ < playerZPosition + 150) {
      this.spawnPattern(this.nextSpawnZ);
      this.nextSpawnZ += this.spawnInterval;
    }

    // Update all active coins
    for (let i = 0; i < this.coins.length; i++) {
      const coin = this.coins[i];
      
      if (coin.active) {
        // Rotate coins
        coin.rotation += deltaTime * 2; // 2 radians per second
        
        // Recycle coins that are behind the player
        if (coin.position.z < playerZPosition - 30) {
          coin.active = false;
          coin.position.set(0, -1000, 0); // Hide it
        }
        
        this.updateCoinMatrix(i);
      }
    }
  }

  checkCollision(playerBounds) {
    if (!this.isLoaded) return null;

    for (let i = 0; i < this.coins.length; i++) {
      const coin = this.coins[i];
      
      if (!coin.active) continue;

      // Simple bounding box collision
      const coinRadius = 0.7; // Slightly larger than coin for easier collection
      
      if (
        Math.abs(playerBounds.x - coin.position.x) < coinRadius + 1 &&
        Math.abs(playerBounds.y - coin.position.y) < coinRadius + 1.5 &&
        Math.abs(playerBounds.z - coin.position.z) < coinRadius + 1.5
      ) {
        // Coin collected!
        coin.active = false;
        coin.position.set(0, -1000, 0);
        this.updateCoinMatrix(i);
        return i; // Return coin index
      }
    }
    
    return null;
  }

  recycleAll() {
    for (let i = 0; i < this.coins.length; i++) {
      this.coins[i].active = false;
      this.coins[i].position.set(0, -1000, 0);
      this.updateCoinMatrix(i);
    }
    this.nextSpawnZ = 20; // Reset to starting spawn position
  }

  getActiveCount() {
    return this.coins.filter(c => c.active).length;
  }
}

export default CoinManager;
