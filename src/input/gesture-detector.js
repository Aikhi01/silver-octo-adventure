function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function countFingers(landmarks) {
  const wrist = landmarks[0];
  const tips = [8, 12, 16, 20];
  const mcps = [5, 9, 13, 17];
  let count = 0;
  for (let i = 0; i < 4; i++) {
    const tipDist = dist(landmarks[tips[i]], wrist);
    const mcpDist = dist(landmarks[mcps[i]], wrist);
    if (tipDist > mcpDist * 1.15) count++;
  }
  const thumbTipDist = dist(landmarks[4], wrist);
  const thumbIpDist = dist(landmarks[3], wrist);
  if (thumbTipDist > thumbIpDist * 1.05) count++;
  return count;
}

export function isFist(landmarks) {
  const wrist = landmarks[0];
  const tips = [8, 12, 16, 20];
  const mcps = [5, 9, 13, 17];
  let folded = 0;
  for (let i = 0; i < 4; i++) {
    const tipDist = dist(landmarks[tips[i]], wrist);
    const mcpDist = dist(landmarks[mcps[i]], wrist);
    if (tipDist < mcpDist * 1.05) folded++;
  }
  // Thumb folded check
  const thumbTipDist = dist(landmarks[4], wrist);
  const thumbIpDist = dist(landmarks[3], wrist);
  if (thumbTipDist < thumbIpDist * 1.05) folded++;
  return folded >= 4;
}

export function createGestureDetector(videoElement, onResult) {
  if (typeof window.Hands !== 'function' || typeof window.Camera !== 'function') {
    throw new Error('MediaPipe Hands or Camera not loaded');
  }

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
    stop() {
      hands.close();
      if (camera.stop) camera.stop();
    },
  };
}
