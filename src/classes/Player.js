import { GAME_CONFIG, LANES } from '../utils/constants.js';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

// Animation states
const AnimationState = {
  RUN: 'run',
  JUMP: 'jump',
  SLIDE: 'slide',
};

class Player {
  constructor(scene, onLoadComplete) {
    this.scene = scene;
    this.onLoadComplete = onLoadComplete;
    this.currentSpeed = GAME_CONFIG.PLAYER_SPEED_START;

    // Model container (Group to hold the FBX model)
    this.mesh = new THREE.Group();
    this.mesh.position.set(LANES[GAME_CONFIG.PLAYER_START_LANE], 0, 0);
    this.scene.add(this.mesh);

    // The actual loaded model
    this.model = null;
    this.modelLoaded = false;

    // Animation
    this.mixer = null;
    this.animations = {};
    this.currentAction = null;
    this.currentAnimationState = AnimationState.RUN;

    // Player state
    this.currentLane = GAME_CONFIG.PLAYER_START_LANE;
    this.targetLaneX = LANES[GAME_CONFIG.PLAYER_START_LANE];

    // Jump state
    this.isJumping = false;
    this.jumpVelocity = 0;
    this.jumpTimer = 0;

    // Slide state
    this.isSliding = false;
    this.slideTimer = 0;

    // Position tracking for collision detection
    this.lastFrameZ = 0;

    // Bounding box for collision (will be set after model loads)
    this.boundingBox = new THREE.Box3();
    this.collisionSize = { width: 1.5, height: 3, depth: 1.5 };

    // Load FBX models
    this.loadModels();
  }

  async loadModels() {
    const loader = new FBXLoader();

    console.log('🎮 Starting to load FBX models...');

    // Create a temporary visible fallback immediately
    this.createFallbackMesh();

    try {
      // Load the run animation model (main character)
      console.log('📦 Loading Standard_Run.fbx...');
      const runModel = await this.loadFBX(loader, '/assets/models/Standard_Run.fbx');
      
      console.log('✅ Standard_Run.fbx loaded successfully!');
      
      // Remove fallback mesh before adding the real model
      if (this.mesh.children.length > 0) {
        const fallback = this.mesh.children[0];
        this.mesh.remove(fallback);
      }

      this.model = runModel;
      this.model.scale.set(0.03, 0.03, 0.03);

      // Enable shadows on all meshes
      this.model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      // Add model to the mesh group
      this.mesh.add(this.model);

      // Setup animation mixer
      this.mixer = new THREE.AnimationMixer(this.model);

      // Extract run animation
      if (runModel.animations && runModel.animations.length > 0) {
        const runClip = runModel.animations[0];
        runClip.name = 'run';
        this.animations.run = this.mixer.clipAction(runClip);
        this.animations.run.setLoop(THREE.LoopRepeat);
        console.log('✅ Run animation loaded');
      }

      // Load jump animation
      console.log('📦 Loading Jumping.fbx...');
      const jumpModel = await this.loadFBX(loader, '/assets/models/Jumping.fbx');
      if (jumpModel.animations && jumpModel.animations.length > 0) {
        const jumpClip = jumpModel.animations[0];
        jumpClip.name = 'jump';
        // Retarget: apply jump animation to the run model's mixer
        this.animations.jump = this.mixer.clipAction(jumpClip);
        this.animations.jump.setLoop(THREE.LoopOnce);
        this.animations.jump.clampWhenFinished = true;
        console.log('✅ Jump animation loaded');
      }

      // Load slide animation
      console.log('📦 Loading Running_Slide.fbx...');
      const slideModel = await this.loadFBX(loader, '/assets/models/Running_Slide.fbx');
      if (slideModel.animations && slideModel.animations.length > 0) {
        const slideClip = slideModel.animations[0];
        slideClip.name = 'slide';
        this.animations.slide = this.mixer.clipAction(slideClip);
        this.animations.slide.setLoop(THREE.LoopOnce);
        this.animations.slide.clampWhenFinished = true;
        console.log('✅ Slide animation loaded');
      }

      // Start with run animation
      this.playAnimation(AnimationState.RUN);

      // Mark as loaded
      this.modelLoaded = true;

      // Listen for animation finished events
      this.mixer.addEventListener('finished', (e) => this.onAnimationFinished(e));

      console.log('🎉 All player models and animations loaded successfully!');

      // Callback when loading is complete
      if (this.onLoadComplete) {
        this.onLoadComplete();
      }
    } catch (error) {
      console.error('❌ Error loading player models:', error);
      console.error('Error details:', error.message);
      console.error('Stack:', error.stack);
      
      // The fallback mesh is already visible, just mark as loaded
      this.modelLoaded = true;
      
      if (this.onLoadComplete) {
        this.onLoadComplete();
      }
    }
  }

  loadFBX(loader, path) {
    return new Promise((resolve, reject) => {
      loader.load(
        path,
        (fbx) => resolve(fbx),
        (progress) => {
          console.log(`Loading ${path}: ${(progress.loaded / progress.total * 100).toFixed(0)}%`);
        },
        (error) => reject(error)
      );
    });
  }

  createFallbackMesh() {
    // Fallback to a simple colorful box if FBX loading fails
    console.log('🔲 Creating fallback mesh (green box)');
    
    const geometry = new THREE.BoxGeometry(
      this.collisionSize.width,
      this.collisionSize.height,
      this.collisionSize.depth
    );
    const material = new THREE.MeshPhongMaterial({ 
      color: 0x00ff00, // Bright green
      emissive: 0x003300, // Slight glow
      shininess: 30
    });
    const fallbackMesh = new THREE.Mesh(geometry, material);
    fallbackMesh.position.y = this.collisionSize.height / 2;
    fallbackMesh.castShadow = true;
    fallbackMesh.receiveShadow = true;
    fallbackMesh.name = 'fallbackPlayer';
    this.mesh.add(fallbackMesh);
    
    console.log('✅ Fallback mesh created and added to scene');
  }

  playAnimation(state, crossFadeDuration = 0.2) {
    if (!this.mixer || !this.animations[state]) return;

    const newAction = this.animations[state];

    if (this.currentAction === newAction) return;

    if (this.currentAction) {
      // Crossfade from current animation to new animation
      newAction.reset();
      newAction.play();
      this.currentAction.crossFadeTo(newAction, crossFadeDuration, true);
    } else {
      newAction.play();
    }

    this.currentAction = newAction;
    this.currentAnimationState = state;
  }

  onAnimationFinished(event) {
    // When jump or slide animation finishes, return to run
    if (event.action === this.animations.jump || event.action === this.animations.slide) {
      this.playAnimation(AnimationState.RUN);
    }
  }

  update(deltaTime) {
    if (!this.modelLoaded) return;

    // Update animation mixer
    if (this.mixer) {
      this.mixer.update(deltaTime);
    }

    // Move forward automatically
    this.mesh.position.z += this.currentSpeed * deltaTime;
    this.lastFrameZ = this.mesh.position.z;

    // Increase speed slowly
    this.currentSpeed = Math.min(
      this.currentSpeed + GAME_CONFIG.PLAYER_ACCELERATION * deltaTime,
      GAME_CONFIG.PLAYER_SPEED_MAX
    );

    // Smooth lane transition
    const lerpSpeed = GAME_CONFIG.LANE_SWITCH_SPEED;
    this.mesh.position.x += (this.targetLaneX - this.mesh.position.x) * lerpSpeed;

    // Handle jump physics
    if (this.isJumping) {
      this.jumpVelocity -= GAME_CONFIG.GRAVITY * deltaTime;
      this.mesh.position.y += this.jumpVelocity * deltaTime;
      this.jumpTimer += deltaTime;

      if (this.mesh.position.y <= 0) {
        this.mesh.position.y = 0;
        this.isJumping = false;
        this.jumpTimer = 0;
        this.jumpVelocity = 0;
        // Animation will return to run via onAnimationFinished
      }
    }

    // Handle slide timing
    if (this.isSliding) {
      this.slideTimer += deltaTime;
      if (this.slideTimer >= GAME_CONFIG.SLIDE_DURATION) {
        this.isSliding = false;
        this.slideTimer = 0;
        // Animation will return to run via onAnimationFinished
      }
    }
  }

  moveLeft() {
    if (this.currentLane > 0) {
      this.currentLane--;
      this.targetLaneX = LANES[this.currentLane];
    }
  }

  moveRight() {
    if (this.currentLane < GAME_CONFIG.LANE_COUNT - 1) {
      this.currentLane++;
      this.targetLaneX = LANES[this.currentLane];
    }
  }

  jump() {
    if (!this.isJumping && !this.isSliding) {
      this.isJumping = true;
      this.jumpVelocity = GAME_CONFIG.JUMP_FORCE;
      this.jumpTimer = 0;

      // Play jump animation
      this.playAnimation(AnimationState.JUMP, 0.1);
    }
  }

  slide() {
    if (!this.isSliding && !this.isJumping) {
      this.isSliding = true;
      this.slideTimer = 0;

      // Play slide animation
      this.playAnimation(AnimationState.SLIDE, 0.1);
    }
  }

  // Get bounding box for collision detection
  getBounds() {
    const halfWidth = this.collisionSize.width / 2;
    const halfDepth = this.collisionSize.depth / 2;
    const height = this.isSliding ? this.collisionSize.height * 0.3 : this.collisionSize.height;

    return {
      minX: this.mesh.position.x - halfWidth,
      maxX: this.mesh.position.x + halfWidth,
      minY: this.mesh.position.y,
      maxY: this.mesh.position.y + height,
      minZ: this.mesh.position.z - halfDepth,
      maxZ: this.mesh.position.z + halfDepth,
    };
  }

  reset() {
    this.mesh.position.set(LANES[GAME_CONFIG.PLAYER_START_LANE], 0, 0);
    this.currentLane = GAME_CONFIG.PLAYER_START_LANE;
    this.targetLaneX = LANES[GAME_CONFIG.PLAYER_START_LANE];
    this.currentSpeed = GAME_CONFIG.PLAYER_SPEED_START;
    this.isJumping = false;
    this.isSliding = false;
    this.jumpVelocity = 0;
    this.slideTimer = 0;
    this.jumpTimer = 0;

    // Reset to run animation
    if (this.modelLoaded) {
      this.playAnimation(AnimationState.RUN, 0);
    }
  }
}

export default Player;