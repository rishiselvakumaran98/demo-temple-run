class InputHandler {
  constructor(player) {
    this.player = player;

    // Track key states for continuous actions (jump/slide)
    this.keys = {
      up: false,
      down: false,
    };

    // Track processed state for single-press actions (lane changes)
    this.processed = {
      left: false,
      right: false,
    };

    this.init();
  }

  init() {
    window.addEventListener('keydown', (event) => this.onKeyDown(event));
    window.addEventListener('keyup', (event) => this.onKeyUp(event));
  }

  onKeyDown(event) {
    // Prevent default browser behavior for arrow keys
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.code)) {
      event.preventDefault();
    }

    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        // Single-press: only trigger if not already processed
        if (!this.processed.left) {
          this.processed.left = true;
          this.player.moveRight(); // Swapped for camera behind player
        }
        break;
      case 'ArrowRight':
      case 'KeyD':
        if (!this.processed.right) {
          this.processed.right = true;
          this.player.moveLeft(); // Swapped for camera behind player
        }
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.keys.up = true;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.keys.down = true;
        break;
    }
  }

  onKeyUp(event) {
    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.processed.left = false;
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.processed.right = false;
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.keys.up = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.keys.down = false;
        break;
    }
  }

  update() {
    // Jump and slide are handled continuously while key is held
    if (this.keys.up) {
      this.player.jump();
    }
    if (this.keys.down) {
      this.player.slide();
    }
  }
}

export default InputHandler;