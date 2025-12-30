# 3D Endless Runner Game - Setup & Deployment Guide

## ✅ Project Setup Complete!

Your Three.js + Vite Endless Runner game is now fully configured and running!

---

## 🚀 Quick Start Commands

### 1. Install Node.js (If Not Already Done)
```bash
# For Linux/WSL (Ubuntu/Debian):
sudo apt update && sudo apt install -y nodejs npm

# Verify installation:
node --version  # Should be 16+
npm --version   # Should be 8+
```

### 2. Navigate to Project Directory
```bash
cd /home/rselvaku/side_projects/endless-runner
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start Development Server
```bash
npm run dev
```

The game will be available at: **http://localhost:3000**

---

## 🎮 Game Controls

| Action | Keys |
|--------|------|
| **Move Left** | `Left Arrow` or `A` |
| **Move Right** | `Right Arrow` or `D` |
| **Jump** | `Up Arrow` or `W` |
| **Slide** | `Down Arrow` or `S` |

---

## 📁 Project Structure

```
endless-runner/
├── src/
│   ├── main.js                    # Game entry point
│   ├── classes/
│   │   ├── Game.js               # Main game engine
│   │   ├── Player.js             # Player mechanics
│   │   ├── PathManager.js        # Infinite path system
│   │   ├── InputHandler.js       # Keyboard controls
│   │   ├── PathSegmentPool.js    # Path segment pooling
│   │   └── ObstaclePool.js       # Obstacle pooling
│   └── utils/
│       └── constants.js          # Game configuration
├── index.html                     # HTML container
├── style.css                      # UI styling
├── package.json                   # Dependencies
├── vite.config.js                 # Vite config
└── README.md                      # Full documentation
```

---

## 🏗️ Architecture Overview

### **Game.js** (Core Engine)
- Initializes Three.js scene with lighting and camera
- Manages game loop with delta time
- Handles collision detection (AABB)
- Controls camera following (LERP smoothing)
- Manages game over state and restart

### **Player.js** (Character Control)
- 3D Box mesh as player character
- Lane switching with smooth animation
- Jump mechanics with gravity physics
- Slide mechanic with temporary scale reduction
- Provides bounding box for collision

### **PathManager.js** (Infinite World)
- Uses object pools to spawn/recycle segments
- Randomly places obstacles on lanes
- Spawns segments ahead of player
- Recycles segments behind player

### **Object Pooling** (Performance)
- **PathSegmentPool**: Reuses path segments (prevents GC stutter)
- **ObstaclePool**: Reuses obstacles (short and tall variants)
- Significantly improves frame rate consistency

### **InputHandler.js** (Controls)
- Listens for keyboard events
- Updates player state each frame

---

## ⚙️ Game Configuration

All game parameters are in **`src/utils/constants.js`**:

```javascript
PLAYER_SPEED_START: 30        // Initial speed
PLAYER_SPEED_MAX: 80          // Max speed
JUMP_FORCE: 25                // Jump height
SLIDE_DURATION: 0.3           // Slide time
OBSTACLE_SPAWN_RATE: 0.3      // Obstacle frequency
LANE_COUNT: 3                 // Number of lanes
```

Edit these values to adjust gameplay difficulty and feel!

---

## 🔧 Available npm Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run serve

# Check for package updates
npm outdated
```

---

## 📊 Performance Optimizations

✅ **Object Pooling**: Reuses meshes instead of creating new ones
✅ **Efficient Rendering**: Scene fog reduces draw distance
✅ **Shadow Mapping**: Pre-calculated shadows for performance
✅ **AABB Collision**: Simple box-based collision detection
✅ **Delta Time Clamping**: Prevents physics jumps on frame drops

---

## 🎯 Game Features Implemented

✅ Infinite 3-lane path system with smooth generation
✅ Player movement (lane switching with lerp)
✅ Jump mechanics with gravity
✅ Slide mechanic with duration
✅ Random obstacle spawning
✅ Chase camera with dynamic look-ahead
✅ Collision detection (AABB)
✅ Game over screen with distance display
✅ Restart functionality
✅ Progressive difficulty (speed increase)
✅ Object pooling for performance

---

## 🚧 Future Enhancements

- [ ] Curved path sections (structure already supports this)
- [ ] Power-ups (shields, speed boosts)
- [ ] Different obstacle types
- [ ] Sound effects and background music
- [ ] Mobile touch controls
- [ ] Leaderboard system
- [ ] Multiple character skins
- [ ] Particle effects (dust trails, explosions)
- [ ] Procedural level generation

---

## 🐛 Troubleshooting

### Port 3000 Already in Use
```bash
# Kill process on port 3000
sudo lsof -ti:3000 | xargs kill -9

# Or specify different port in vite.config.js
```

### Module Import Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Three.js Not Loading
```bash
# Ensure three.js is installed
npm list three

# Reinstall if needed
npm install three@latest
```

### Game Runs Slowly
- Reduce `OBSTACLE_SPAWN_RATE` in `constants.js`
- Check browser console for errors (F12)
- Ensure hardware acceleration is enabled in browser

---

## 📚 Learning Resources

- **Three.js Docs**: https://threejs.org/docs/
- **Vite Guide**: https://vitejs.dev/guide/
- **Object Pooling Pattern**: Classic performance optimization for games
- **AABB Collision**: Simple but effective for box-shaped objects

---

## 🎓 Key Concepts Demonstrated

1. **Object-Oriented Design**: Separate classes for different game systems
2. **Object Pooling**: Pre-allocate and reuse objects for performance
3. **Smooth Animations**: LERP for camera and player movement
4. **Physics Simulation**: Gravity, jumping, and collision detection
5. **Game Loop**: Delta time-based update and render cycle
6. **Resource Management**: Proper cleanup and recycling of game objects

---

## 📞 Need Help?

1. Check [README.md](README.md) for detailed documentation
2. Review source code comments for implementation details
3. Check [vite.config.js](vite.config.js) for build configuration
4. Inspect browser console (F12) for error messages

---

## ✨ Enjoy Your Game!

The development server is ready. Open `http://localhost:3000` in your browser and start playing!

**Happy coding! 🚀**
