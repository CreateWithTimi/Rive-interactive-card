class RiveInstance {
  constructor(canvasId, rivePath, stateMachineName) {
    this.canvasId = canvasId;
    this.rivePath = rivePath;
    this.stateMachineName = stateMachineName;

    this.rive = null;
    this.inputs = {};
    this.isReady = false;
    this.resizeObserver = null;
  }

  async init() {
    const canvas = document.getElementById(this.canvasId);
    if (!canvas) {
      console.warn(`[Rive] Canvas #${this.canvasId} not found`);
      return false;
    }

    try {
      if (typeof rive === "undefined") {
        console.warn("[Rive] Runtime not loaded");
        return false;
      }

      this.rive = new rive.Rive({
        src: this.rivePath,
        canvas: canvas,
        stateMachines: this.stateMachineName,
        autoplay: true,
        onLoad: () => {
          this._onRiveLoaded();
        },
        onLoadError: (err) => {
          console.error("[Rive] Load error:", err);
          this.isReady = false;
        },
      });

      return true;
    } catch (err) {
      console.error("[Rive] Init failed:", err);
      return false;
    }
  }

  _onRiveLoaded() {
    console.log("[Rive] File loaded successfully");

    try {
      const inputs = this.rive.stateMachineInputs(this.stateMachineName);

      if (inputs && inputs.length > 0) {
        inputs.forEach((input) => {
          this.inputs[input.name] = input;
          console.log(`[Rive] Found input: ${input.name} (${input.type})`);
        });

        this.isReady = true;
        console.log("[Rive] Ready!");
        this._setupResize();
      } else {
        console.error("[Rive] No inputs found in state machine");
        this.isReady = false;
      }
    } catch (err) {
      console.error("[Rive] Failed to get inputs:", err);
      this.isReady = false;
    }
  }

  _setupResize() {
    const canvas = document.getElementById(this.canvasId);
    if (!canvas) return;

    this.resizeObserver = new ResizeObserver(() => {
      if (!this.rive) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      this.rive.resizeDrawingSurfaceToCanvas();
    });

    this.resizeObserver.observe(canvas);

    // Initial resize
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    this.rive.resizeDrawingSurfaceToCanvas();
  }

  setNumber(inputName, value) {
    if (!this.isReady || !this.inputs[inputName]) {
      console.warn(`[Rive] Input "${inputName}" not available`);
      return false;
    }

    this.inputs[inputName].value = value;
    console.log(`[Rive] Set ${inputName} = ${value}`);
    return true;
  }

  fire(triggerName) {
    if (!this.isReady || !this.inputs[triggerName]) {
      console.warn(`[Rive] Trigger "${triggerName}" not available`);
      return false;
    }

    this.inputs[triggerName].fire();
    console.log(`[Rive] Fired: ${triggerName}`);
    return true;
  }

  dispose() {
    console.log("[Rive] Disposing instance");

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.rive) {
      this.rive.cleanup();
      this.rive = null;
    }

    this.inputs = {};
    this.isReady = false;
  }
}

const RiveManager = {
  instances: new Map(),

  register(id, instance) {
    this.instances.set(id, instance);
  },

  get(id) {
    return this.instances.get(id);
  },

  disposeAll() {
    this.instances.forEach((instance) => instance.dispose());
    this.instances.clear();
  },
};

window.addEventListener("beforeunload", () => {
  RiveManager.disposeAll();
});
