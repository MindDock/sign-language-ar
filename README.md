# SignVerse AR — 手语识别与翻译系统

> Real-time sign language recognition, translation, and AR visualization powered by MediaPipe + WebGL.

![Preview](public/preview.png)

## ✨ Features

- **全屏 AR 摄像头** — 全屏显示摄像头，无黑边，沉浸式体验
- **MediaPipe 精准识别** — 基于 Google MediaPipe HandLandmarker，GPU 加速，实时追踪双手 21 个关节点
- **多巴胺粒子特效** — 关节彩色发光 + 彗星尾巴粒子轨迹，五根手指独立配色（金/蓝/粉/绿/紫），识别成功时彩虹爆发
- **实时手语翻译** — 支持 ASL 字母、数字 0–5、常用手势（👍 OK ✌️ 🤟 🤙 等），中英双语展示
- **句子构建** — 识别到的手势可逐个拼成完整句子并实时翻译
- **学习中心** — 7 套分级课程（基础手势 → 数字 → ASL 字母 → 综合挑战），做出目标手势自动打分跳题
- **手语资料库** — 30+ 手势的中英文说明、动作指导、难度标记，支持搜索和分类筛选
- **等价手势匹配** — 学习模式智能识别物理动作相同的手势（如 F≈OK、V≈Peace≈2）

## 🖥️ Tech Stack

| Layer | Tech |
|-------|------|
| 识别引擎 | [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) |
| 前端框架 | React 18 + TypeScript + Vite |
| 粒子渲染 | Canvas 2D (纯手写粒子系统) |
| 状态管理 | Zustand |
| UI 动画 | Framer Motion + Tailwind CSS |

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

Open http://localhost:5180 — allow camera access when prompted.

> **Note**: MediaPipe WASM and model files are loaded from CDN on first run (~10 MB). Requires an internet connection for initial load.

## 🎮 Usage

| 操作 | 说明 |
|------|------|
| 将手放在摄像头前 | 自动检测并显示关节特效 |
| 底部导航栏 | 切换识别 / 学习 / 资料三种模式 |
| 左下角 `☰` | 打开侧栏：镜像、粒子特效、调试信息开关 |
| 识别模式右侧 | 实时显示当前手势名称、中文翻译和动作指导 |
| 学习模式 | 选课程 → 跟着右侧卡片做手势 → 自动跳下一题 |

## 📦 Recognized Signs

**ASL Letters**: A B C D F I K L O S U V W Y

**Numbers**: 0 1 2 3 4 5

**Common Gestures**: Thumbs Up · OK · Peace · Rock · Love · Open Palm · Fist · Point · Call Me

## 📁 Project Structure

```
sign-language-ar/
├── src/
│   ├── engine/
│   │   ├── mediapipe.ts       # MediaPipe init & landmark detection
│   │   ├── signClassifier.ts  # Gesture classification + equivalence matching
│   │   └── particles.ts       # Particle system & canvas rendering
│   ├── components/
│   │   ├── CameraView.tsx     # Full-screen camera + animation loop
│   │   ├── HandCanvas.tsx     # AR ambient effects & corner decorations
│   │   ├── TranslationHUD.tsx # Real-time translation overlay
│   │   ├── LearningPanel.tsx  # Guided lesson UI
│   │   └── SignLibrary.tsx    # Searchable sign dictionary
│   ├── data/
│   │   └── signDictionary.ts  # Sign entries & lesson definitions
│   └── store/
│       └── useStore.ts        # Zustand global state
└── public/
    └── preview.png
```

## 🛠️ Roadmap

- [ ] 更多 ASL 字母（G H J M N P Q R T X Z）
- [ ] 中国手语（CSL）支持
- [ ] 动态手势识别（J、Z 等需要轨迹的字母）
- [ ] 自定义手势训练
- [ ] 移动端适配

## License

MIT
