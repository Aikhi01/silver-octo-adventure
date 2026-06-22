# 粒子交互宇宙 — 继续设计方案

> 基于 `docs/superpowers/plans/2026-06-22-particle-galaxy-plan.md` 的 Task 6-16 继续推进。
> 本设计已根据需求精简：输入层仅保留 MediaPipe Hands 手势，移除鼠标/触摸回退。

## 目标

完成一个响应式 Web/H5 应用：彩色粒子组成银河系，并通过 MediaPipe 手势在不同形态（心形、玫瑰、鸽子、球形、漩涡、图片 1/2、全部图片）之间切换。

## 架构

```
输入层：MediaPipe Hands（唯一输入源）
        ↓
主循环：main.js — 手势 → 模式 → 目标点 → 物理更新 → 渲染
        ↓
粒子系统：particle-system.js + transitions.js
        ↓
物理：forces.js（吸引、阻尼、积分）
        ↓
渲染：WebGL renderer.js / Canvas2D fallback
        ↑
形状/图片：shape-generators.js + image-sampler.js + image-loader.js
        ↑
状态：state.js + config.js
```

## 数据流

```
MediaPipe Hands → gesture-detector → state.gesture
                                         ↓
                              applyModeFromGesture
                                         ↓
                                     state.mode
                                         ↓
                          state.targets[mode]
                                         ↓
                              system.setTargets
                                         ↓
                    每帧 computeAttraction + computeDamping + integrate
                                         ↓
                              renderer.render(particles)
```

## 调整说明

- 移除 `src/input/pointer-input.js` 与鼠标/触摸回退逻辑。
- 保留 `src/input/gesture-detector.js`，手势结果直接写入 `state.gesture`。
- 摄像头不可用时，UI 显示“摄像头未启用”，主循环继续渲染默认银河系，不阻塞。

## 剩余任务队列

1. **Task 6**：图片加载器（`loadImageFromFile`、`imageToCanvas`、拖放）。
2. **Task 7**：粒子系统与过渡动画（创建、`resize`、`setTargets`、`lerp`/`easeOutElastic`）。
3. **Task 8**：WebGL 渲染器与着色器。
4. **Task 9（已精简）**：删除 `pointer-input`，保留 `gesture-detector` 直接驱动状态。
5. **Task 10**：MediaPipe 手势检测集成到 `index.html` + `main.js`。
6. **Task 11**：UI 控制面板与手势提示。
7. **Task 12**：主应用循环与样例图片集成。
8. **Task 13**：鸽子形状优化。
9. **Task 14**：Canvas2D 降级方案。
10. **Task 15**：拖尾光效与视觉增强。
11. **Task 16**：最终集成与手动测试。

## 错误处理

- WebGL 初始化失败自动降级到 Canvas2D，并将粒子数限制为 5000。
- 摄像头不可用或用户拒绝时，UI 提示并继续运行默认银河系。
- 图片跨域或加载失败仅输出警告，不影响主循环。

## 测试策略

- 每个新增模块先写失败测试，实现后通过 `tests/test-runner.html` 验证。
- 每个任务完成后提交一次 git。
- 最终实现完成后在浏览器中手动验证全部功能。

## 手势映射

| 手势 | 模式 |
|------|------|
| 握拳 | `all`（全部图片） |
| 1 指 | `heart` |
| 2 指 | `rose` |
| 3 指 | `dove` |
| 4 指 | `image1` |
| 5 指 | `image2` |
| 无手势 | 保持当前模式 |

## UI 需求

- 上传图片 1 / 图片 2。
- 粒子数量选择（5000/10000/15000/20000）。
- 当前模式显示。
- 当前手势显示。
- 摄像头状态提示。

## 视觉增强

- 粒子发光着色器（core + glow）。
- 可选运动拖尾（部分透明清屏）。

## 文件结构

```
D:/粒子交互/
├── index.html
├── src/
│   ├── main.js
│   ├── config.js
│   ├── state.js
│   ├── webgl/
│   │   ├── renderer.js
│   │   ├── shaders.js
│   │   └── canvas2d-fallback.js
│   ├── particles/
│   │   ├── particle-system.js
│   │   ├── forces.js
│   │   └── transitions.js
│   ├── shapes/
│   │   ├── shape-generators.js
│   │   └── dove-path.js
│   ├── image/
│   │   ├── image-loader.js
│   │   └── image-sampler.js
│   ├── input/
│   │   └── gesture-detector.js
│   └── ui/
│       ├── ui-controls.js
│       └── gesture-hint.js
├── assets/
│   └── images/
├── tests/
│   ├── test-runner.html
│   ├── test-utils.js
│   ├── state.test.js
│   ├── shape-generators.test.js
│   ├── forces.test.js
│   ├── image-sampler.test.js
│   ├── gesture-detector.test.js
│   └── particle-system.test.js
└── docs/superpowers/
    ├── specs/2026-06-22-particle-galaxy-design.md
    └── plans/2026-06-22-particle-galaxy-plan.md
```
