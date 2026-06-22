const MODE_NAMES = {
  galaxy: '银河系',
  heart: '心形',
  rose: '玫瑰花形',
  dove: '鸽子形',
  sphere: '球形',
  vortex: '漩涡形',
  image1: '图片1',
  image2: '图片2',
  all: '全部图片',
};

export function modeName(mode) {
  return MODE_NAMES[mode] || mode;
}

export function gestureText(gesture) {
  if (!gesture.active) return '无';
  if (gesture.isFist) return '握拳（全部图片）';
  return `${gesture.fingerCount} 指`;
}
