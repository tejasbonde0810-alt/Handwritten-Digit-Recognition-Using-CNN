const canvas = document.getElementById("drawCanvas");
const ctx = canvas.getContext("2d");
const clearBtn = document.getElementById("clearBtn");
const predictBtn = document.getElementById("predictBtn");
const resultContent = document.getElementById("resultContent");
const confidenceArea = document.getElementById("confidenceArea");
let drawing = false;
let hasDrawing = false;

function resetCanvas() {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 19;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#111111";
  hasDrawing = false;
}
function pointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height
  };
}
canvas.addEventListener("pointerdown", (event) => {
  drawing = true;
  canvas.setPointerCapture(event.pointerId);
  const p = pointFromEvent(event);
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 0.1, p.y + 0.1); ctx.stroke();
  hasDrawing = true;
});
canvas.addEventListener("pointermove", (event) => {
  if (!drawing) return;
  const p = pointFromEvent(event);
  ctx.lineTo(p.x, p.y); ctx.stroke();
});
function stopDrawing() { drawing = false; ctx.beginPath(); }
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

clearBtn.addEventListener("click", () => {
  resetCanvas();
  confidenceArea.hidden = true;
  resultContent.innerHTML = '<div class="gift">🎁</div><h3>Your number is waiting...</h3><p>Make a drawing and let the AI take a guess.</p>';
});

predictBtn.addEventListener("click", async () => {
  if (!hasDrawing) {
    resultContent.innerHTML = '<div class="gift">✏️</div><h3>Draw something first!</h3><p>Your digit is waiting on the canvas.</p>';
    confidenceArea.hidden = true;
    return;
  }
  predictBtn.disabled = true;
  predictBtn.textContent = "🎄 Thinking...";
  try {
    const response = await fetch("/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: canvas.toDataURL("image/png") })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Prediction failed.");
    resultContent.innerHTML = `<div class="big-digit">${data.digit}</div><div class="result-caption">SANTA'S AI GUESSES</div>`;
    confidenceArea.hidden = false;
    document.getElementById("confidenceText").textContent = `${data.confidence}%`;
    document.getElementById("confidenceFill").style.width = `${Math.min(100, data.confidence)}%`;
  } catch (error) {
    resultContent.innerHTML = `<div class="gift">⚠️</div><h3>Oops, something went wrong</h3><p>${error.message}</p>`;
    confidenceArea.hidden = true;
  } finally {
    predictBtn.disabled = false;
    predictBtn.textContent = "✨ Reveal my digit";
  }
});
resetCanvas();
