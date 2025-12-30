import { GAME_CONFIG, LANES } from '../utils/constants.js';

class PathManager {
  constructor(scene, segmentPool, obstaclePool) {
    this.scene = scene;
    this.segmentPool = segmentPool;
    this.obstaclePool = obstaclePool;
    this.pathSegments = [];
    this.nextSpawnZ = 0;
    this.lastPlayerZ = 0;
    this.initializeInitialPath();
  }

  initializeInitialPath() {
    // Spawn initial segments
    for (let i = 0; i < 5; i++) {
      this.spawnSegment(this.nextSpawnZ);
      this.nextSpawnZ += GAME_CONFIG.PATH_SEGMENT_LENGTH;
    }
  }

  spawnSegment(zPosition) {
    const segment = this.segmentPool.getSegment();
    segment.position.set(0, 0, zPosition);
    this.pathSegments.push({ mesh: segment, zPosition });

    // Randomly spawn obstacles on this segment
    if (Math.random() < GAME_CONFIG.OBSTACLE_SPAWN_RATE) {
      const lane = Math.floor(Math.random() * GAME_CONFIG.LANE_COUNT);
      const offsetZ = zPosition + GAME_CONFIG.PATH_SEGMENT_LENGTH / 2;
      this.obstaclePool.getObstacle(lane, offsetZ);
    }
  }

  update(playerZPosition) {
    this.lastPlayerZ = playerZPosition;

    // Spawn new segments ahead of the player
    while (this.nextSpawnZ < playerZPosition + GAME_CONFIG.PATH_SPAWN_DISTANCE) {
      this.spawnSegment(this.nextSpawnZ);
      this.nextSpawnZ += GAME_CONFIG.PATH_SEGMENT_LENGTH;
    }

    // Recycle segments behind the player
    const segmentsToRemove = [];
    for (let i = 0; i < this.pathSegments.length; i++) {
      const segment = this.pathSegments[i];
      if (segment.zPosition < playerZPosition + GAME_CONFIG.PATH_RECYCLE_DISTANCE) {
        segmentsToRemove.push(i);
      }
    }

    // Remove from back to front to maintain indices
    for (let i = segmentsToRemove.length - 1; i >= 0; i--) {
      const index = segmentsToRemove[i];
      const segment = this.pathSegments[index];
      this.segmentPool.recycleSegment(segment.mesh);
      this.pathSegments.splice(index, 1);
    }
  }

  recycleAll() {
    for (const segment of this.pathSegments) {
      this.segmentPool.recycleSegment(segment.mesh);
    }
    this.pathSegments = [];
    this.nextSpawnZ = 0;
  }

  getSegmentCount() {
    return this.pathSegments.length;
  }
}

export default PathManager;