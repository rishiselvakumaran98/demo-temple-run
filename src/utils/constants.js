// Game configuration constants
export const GAME_CONFIG = {
  // World
  WORLD_WIDTH: 30,
  LANE_WIDTH: 10,
  LANE_COUNT: 3,
  PATH_SEGMENT_LENGTH: 40,
  PATH_SPAWN_DISTANCE: 500,
  PATH_RECYCLE_DISTANCE: -50,

  // Player
  PLAYER_SIZE: 2,
  PLAYER_START_LANE: 1, // Middle lane (0, 1, 2)
  PLAYER_SPEED_START: 30,
  PLAYER_SPEED_MAX: 80,
  PLAYER_ACCELERATION: 0.1,

  // Controls
  LANE_SWITCH_SPEED: 0.15,
  JUMP_FORCE: 25,
  JUMP_DURATION: 0.5,
  SLIDE_DURATION: 0.3,
  SLIDE_HEIGHT_SCALE: 0.3,

  // Camera
  CAMERA_DISTANCE: 20,
  CAMERA_HEIGHT: 12,
  CAMERA_LERP_SPEED: 0.1,

  // Obstacles
  OBSTACLE_SPAWN_RATE: 0.3,
  OBSTACLE_WIDTH: 3,
  OBSTACLE_HEIGHT_SHORT: 4,
  OBSTACLE_HEIGHT_TALL: 8,
  OBSTACLE_HEIGHT_OVERHEAD: 4,
  OBSTACLE_OVERHEAD_Y_POSITION: 6, // Height where overhead barriers are positioned
  OBSTACLE_DEPTH: 3,

  // Physics
  GRAVITY: 40,

  // Rendering
  FOV: 75,
  NEAR: 0.1,
  FAR: 1000,
  BG_COLOR: 0x87ceeb,
};

// Lane positions
export const LANES = {
  0: -10, // Left lane
  1: 0,   // Middle lane
  2: 10,  // Right lane
};

// Backwards compatibility
export const LANE_WIDTH = 2;
export const NUM_LANES = 3;
export const PLAYER_SPEED = 5;
export const JUMP_HEIGHT = 2;
export const SLIDE_HEIGHT = 0.5;
export const OBSTACLE_WIDTH = 1;
export const OBSTACLE_HEIGHT = 1;
export const OBSTACLE_DEPTH = 1;
export const PATH_SEGMENT_LENGTH = 10;

export default GAME_CONFIG;