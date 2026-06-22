export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function imageToCanvas(img, maxPixels = 1920 * 1080) {
  if (img.src && (img.naturalWidth === 0 || img.naturalHeight === 0)) {
    throw new Error('Image not loaded');
  }
  const canvas = document.createElement('canvas');
  let { width, height } = img;
  const ratio = (width * height) / maxPixels;
  if (ratio > 1) {
    const scale = 1 / Math.sqrt(ratio);
    width = Math.floor(width * scale);
    height = Math.floor(height * scale);
  }
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);
  return canvas;
}

export function setupDragDrop(element, onDrop) {
  element.addEventListener('dragover', (e) => { e.preventDefault(); });
  element.addEventListener('drop', (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) onDrop(file);
  });
}
