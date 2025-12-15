function logStatus(message, type = "info") {
  const log = document.getElementById("statusLog");
  const timestamp = new Date().toLocaleTimeString();
  const prefix = type === "error" ? "❌" : type === "success" ? "✅" : "ℹ️";
  log.textContent += `[${timestamp}] ${prefix} ${message}\n`;
  log.scrollTop = log.scrollHeight;
}

const testRive = new RiveInstance(
  "testCanvas",
  "test.riv",
  "testSM" // State machine name
);

async function init() {
  logStatus("Initializing...");

  const success = await testRive.init();

  if (success) {
    logStatus("Rive created", "success");

    let attempts = 0;
    const checkReady = setInterval(() => {
      attempts++;

      if (testRive.isReady) {
        clearInterval(checkReady);
        logStatus("Rive ready!", "success");

        // List available inputs
        Object.keys(testRive.inputs).forEach((name) => {
          logStatus(`Input found: ${name}`, "info");
        });

        setupControls();
      } else if (attempts > 10) {
        clearInterval(checkReady);
        logStatus("Timeout - check console", "error");
      }
    }, 500);
  } else {
    logStatus("Init failed", "error");
  }

  RiveManager.register("test", testRive);
}

function setupControls() {
  const numberInput = document.getElementById("numberInput");
  const numberValue = document.getElementById("numberValue");
  const fireTriggerBtn = document.getElementById("fireTrigger");

  numberInput.addEventListener("input", (e) => {
    const value = parseInt(e.target.value);
    numberValue.textContent = value;
    testRive.setNumber("stepValue", value);
    logStatus(`stepValue = ${value}`, "success");
  });

  fireTriggerBtn.addEventListener("click", () => {
    testRive.fire("advance");
    logStatus("Trigger fired!", "success");
  });

  document.getElementById("dispose").addEventListener("click", () => {
    testRive.dispose();
    logStatus("Disposed", "info");
  });

  document.getElementById("reinit").addEventListener("click", async () => {
    await testRive.init();
    logStatus("Re-initialized", "info");
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
