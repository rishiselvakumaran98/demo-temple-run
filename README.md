# 3D Endless Runner Game

## Overview
This is a functional **3D Endless Runner game** prototype inspired by Temple Run, built with **Three.js**, **Vite**, and **Vanilla JavaScript**. The game features infinite path generation, dynamic obstacle placement, smooth camera controls, and optimized performance through object pooling.

## ✨ Key Features
- **Infinite 3-Lane Path System**: Path segments spawn ahead and recycle behind the player for seamless streaming
- **Dynamic Player Controls**:
  - **Left Arrow / A**: Switch to left lane (smooth lerp animation)
  - **Right Arrow / D**: Switch to right lane (smooth lerp animation)
  - **Up Arrow / W**: Jump with parabolic arc
  - **Down Arrow / S**: Slide (scales player down temporarily)
- **Progressive Difficulty**: Player speed increases gradually as distance increases
- **Chase Camera**: Smooth LERP-based camera following with look-ahead
- **Object Pooling**: Efficient management of path segments and obstacles to prevent garbage collection stutters
- **AABB Collision Detection**: Simple but effective collision system
- **Game Over & Restart**: Displays distance traveled when hitting obstacles

## 🏗️ Project Architecture

```
endless-runner/
├── src/
│   ├── main.js                    # Entry point - initializes Game
│   ├── classes/
│   │   ├── Game.js               # Core game loop, scene setup, collision checks
│   │   ├── Player.js             # Player movement, jumping, sliding, bounds calculation
│   │   ├── PathManager.js        # Manages infinite path spawning/recycling + obstacle placement
│   │   ├── InputHandler.js       # Keyboard input handling
│   │   ├── PathSegmentPool.js    # Object pooling for path segments
│   │   └── ObstaclePool.js       # Object pooling for obstacles
│   └── utils/
│       └── constants.js          # Game configuration & lane positions
├── style.css                      # UI styling for game over screen
├── index.html                     # Canvas container
├── package.json                   # Dependencies
├── vite.config.js                 # Vite bundler config
└── README.md                      # This file
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** 16+ (tested with 18.20.8)
- **npm** 8+ (tested with 10.8.2)

### Installation

**Step 1: Install npm (if not already installed)**
```bash
# On Ubuntu/Debian WSL:
sudo apt update && sudo apt install -y nodejs npm
```

**Step 2: Install project dependencies**
```bash
cd /home/rselvaku/side_projects/endless-runner
npm install
```

### Running the Development Server

**Start the dev server:**
```bash
npm run dev
```

The game will automatically open at `http://localhost:3000`

If it doesn't open automatically, manually navigate to the URL in your browser.

### Building for Production

```bash
npm run build
```

This creates an optimized build in the `dist/` folder.

## 🎮 Gameplay Instructions

| Action | Key(s) |
|--------|--------|
| Move Left | `Left Arrow` or `A` |
| Move Right | `Right Arrow` or `D` |
| Jump | `Up Arrow` or `W` |
| Slide | `Down Arrow` or `S` |

**Objective**: Run as far as possible without hitting obstacles. Your distance is measured in units and displayed on the Game Over screen.

## ⚙️ Configuration

Game parameters can be customized in [src/utils/constants.js](src/utils/constants.js):

```javascript
export const GAME_CONFIG = {
  PLAYER_SPEED_START: 30,      // Initial movement speed
  PLAYER_SPEED_MAX: 80,         // Maximum speed
  PLAYER_ACCELERATION: 0.1,     // Speed increase per frame
  JUMP_FORCE: 25,               // Jump height
  LANE_SWITCH_SPEED: 0.15,      // Smoothness of lane switching
  OBSTACLE_SPAWN_RATE: 0.3,     // Probability of obstacle per segment
  // ... more settings
};
```

## 🏛️ Architecture Overview

### Game.js
- Main game engine with Three.js scene setup
- Initializes camera, lighting, renderer
- Runs game loop with collision detection
- Handles pause/restart logic

### Player.js
- 3D box mesh representing the player
- Tracks current lane and target lane for smooth transitions
- Implements jump with gravity physics
- Implements slide mechanic with temporary scale reduction
- Provides bounding box for collision detection

### PathManager.js
- Uses `PathSegmentPool` to recycle path segments
- Uses `ObstaclePool` to spawn obstacles on lanes
- Spawns new segments ahead of player
- Recycles old segments behind player (prevents memory leaks)

### Object Pooling
- **PathSegmentPool**: Pre-allocates path segments and reuses them
- **ObstaclePool**: Pre-allocates obstacles (short and tall variants) and reuses them
- Result: Smooth gameplay without garbage collection pauses

### InputHandler.js
- Listens for keyboard events
- Updates player movement state each frame

## 🔧 Technical Details

### Physics
- **Gravity**: 40 units/second² (configurable)
- **Jump Duration**: 0.5 seconds max
- **Slide Duration**: 0.3 seconds
- **Lane Switching**: Smooth LERP interpolation (15% per frame)

### Performance Optimizations
- Object pooling for path segments and obstacles
- Efficient AABB collision detection
- Scene fog to limit rendering distance
- Shadow mapping for realistic lighting

### Rendering
- **Three.js** for 3D graphics
- **Phong material** for realistic lighting
- **Directional light** with shadow casting
- **Ambient light** for base illumination

## 📝 File Descriptions

- **main.js**: Imports and initializes the Game class, starts the game loop
- **Game.js**: Manages the Three.js scene, camera, renderer, and main game loop
- **Player.js**: Handles player model, movement, jumping, and sliding mechanics
- **PathManager.js**: Spawns and recycles path segments, manages obstacle placement
- **InputHandler.js**: Processes keyboard input and updates player state
- **PathSegmentPool.js**: Implements object pooling for path segments
- **ObstaclePool.js**: Implements object pooling for obstacles with different heights
- **constants.js**: Centralized game configuration for easy tweaking

## 🐛 Known Limitations

- Path segments are currently straight (structured for corners in future)
- Obstacles are simple boxes (can be enhanced with 3D models)
- Single-player mode only
- No sound or music

## 🚧 Future Enhancements

- [ ] Path curves and turns
- [ ] Power-ups (shields, speed boost)
- [ ] Different character models
- [ ] Sound effects and music
- [ ] Leaderboards
- [ ] Mobile touch controls
- [ ] Procedural obstacle variety
- [ ] Particle effects

## 📄 License

MIT License - feel free to use this project for learning and development.

## 🤝 Contributing

Contributions are welcome! Feel free to submit issues or pull requests for improvements.

## 📞 Support

For issues or questions, please open an issue on the repository.

---

**Enjoy the game! 🎮**