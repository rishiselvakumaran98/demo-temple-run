import { GAME_CONFIG } from '../utils/constants.js';
import * as THREE from 'three';

class PathSegmentPool {
  constructor(scene, initialSize = 20) {
    this.scene = scene;
    this.pool = [];
    this.activeSegments = [];
    this.initialSize = initialSize;
    this.initializePool();
  }

  initializePool() {
    for (let i = 0; i < this.initialSize; i++) {
      const segment = this.createSegment();
      this.pool.push(segment);
    }
  }

  createSegment() {
    const geometry = new THREE.BoxGeometry(
      GAME_CONFIG.WORLD_WIDTH,
      0.5,
      GAME_CONFIG.PATH_SEGMENT_LENGTH
    );
    const material = new THREE.MeshPhongMaterial({ color: 0x8B7355 }); // Brown color
    const segment = new THREE.Mesh(geometry, material);
    segment.castShadow = true;
    segment.receiveShadow = true;
    segment.visible = false;
    segment.pooled = true;
    this.scene.add(segment);
    return segment;
  }

  getSegment() {
    let segment;
    if (this.pool.length > 0) {
      segment = this.pool.pop();
    } else {
      segment = this.createSegment();
    }
    segment.visible = true;
    this.activeSegments.push(segment);
    return segment;
  }

  recycleSegment(segment) {
    segment.visible = false;
    const index = this.activeSegments.indexOf(segment);
    if (index > -1) {
      this.activeSegments.splice(index, 1);
    }
    this.pool.push(segment);
  }

  recycleAll() {
    while (this.activeSegments.length > 0) {
      this.recycleSegment(this.activeSegments[0]);
    }
  }

  getActiveCount() {
    return this.activeSegments.length;
  }
}

export default PathSegmentPool;