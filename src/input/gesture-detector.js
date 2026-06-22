export function countFingers(landmarks) {
  const tips = [8, 12, 16, 20];
  const pips = [6, 10, 14, 18];
  let count = 0;
  for (let i = 0; i < 4; i++) {
    if (landmarks[tips[i]].y < landmarks[pips[i]].y) count++;
  }
  if (landmarks[4].x < landmarks[3].x) count++;
  return count;
}

export function isFist(landmarks) {
  const tips = [8, 12, 16, 20];
  const mcps = [5, 9, 13, 17];
  let folded = 0;
  for (let i = 0; i < 4; i++) {
    if (landmarks[tips[i]].y > landmarks[mcps[i]].y) folded++;
  }
  return folded >= 3;
}

export function createGestureDetector(videoElement, onResult) {
  const hands = new window.Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
  });
  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
  hands.onResults((results) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const lm = results.multiHandLandmarks[0];
      const indexTip = lm[8];
      const rect = videoElement.getBoundingClientRect();
      onResult({
        active: true,
        x: (indexTip.x - 0.5) * rect.width,
        y: (indexTip.y - 0.5) * rect.height,
        fingerCount: countFingers(lm),
        isFist: isFist(lm),
      });
    } else {
      onResult({ active: false });
    }
  });

  const camera = new window.Camera(videoElement, {
    onFrame: async () => { await hands.send({ image: videoElement }); },
    width: 320,
    height: 240,
  });

  return {
    async start() { await camera.start(); },
    stop() { if (camera.stop) camera.stop(); },
  };
}
