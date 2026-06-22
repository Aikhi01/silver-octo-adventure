export function createUI(container, options) {
  container.innerHTML = `
    <div id="controls" style="background:rgba(0,0,0,0.6);padding:10px;border-radius:8px;max-width:260px;font-size:14px;">
      <h3 style="margin:0 0 8px">粒子控制台</h3>
      <label>上传图片1: <input type="file" id="upload1" accept="image/*"></label><br><br>
      <label>上传图片2: <input type="file" id="upload2" accept="image/*"></label><br><br>
      <label>粒子数: <select id="particleCount">
        <option value="5000">5000</option>
        <option value="10000" selected>10000</option>
        <option value="15000">15000</option>
        <option value="20000">20000</option>
      </select></label><br><br>
      <div id="modeDisplay">模式: 银河系</div>
      <div id="gestureDisplay">手势: 无</div>
      <div id="cameraDisplay">摄像头: 初始化中...</div>
    </div>
  `;

  const upload1 = container.querySelector('#upload1');
  const upload2 = container.querySelector('#upload2');
  const particleCount = container.querySelector('#particleCount');
  const modeDisplay = container.querySelector('#modeDisplay');
  const gestureDisplay = container.querySelector('#gestureDisplay');
  const cameraDisplay = container.querySelector('#cameraDisplay');

  const onUpload1 = (e) => options.onUploadImage1?.(e.target.files[0]);
  const onUpload2 = (e) => options.onUploadImage2?.(e.target.files[0]);
  const onCountChange = (e) => options.onParticleCountChange?.(parseInt(e.target.value, 10));

  upload1.addEventListener('change', onUpload1);
  upload2.addEventListener('change', onUpload2);
  particleCount.addEventListener('change', onCountChange);

  return {
    setModeText(text) { modeDisplay.textContent = `模式: ${text}`; },
    setGestureText(text) { gestureDisplay.textContent = `手势: ${text}`; },
    setCameraText(text) { cameraDisplay.textContent = `摄像头: ${text}`; },
    destroy() {
      upload1.removeEventListener('change', onUpload1);
      upload2.removeEventListener('change', onUpload2);
      particleCount.removeEventListener('change', onCountChange);
      container.innerHTML = '';
    },
  };
}
