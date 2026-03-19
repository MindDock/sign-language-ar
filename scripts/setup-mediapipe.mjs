/**
 * Downloads MediaPipe WASM and model files to public/ for offline / no-CDN use.
 * Run once after `npm install`: npm run setup
 */
import { copyFileSync, existsSync, mkdirSync } from 'fs';
import { createWriteStream } from 'fs';
import { get } from 'https';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function ensureDir(dir) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

// 1. Copy WASM files from node_modules
function copyWasm() {
  const src = resolve(root, 'node_modules/@mediapipe/tasks-vision/wasm');
  const dst = resolve(root, 'public/wasm');
  ensureDir(dst);
  const files = [
    'vision_wasm_internal.js',
    'vision_wasm_internal.wasm',
    'vision_wasm_nosimd_internal.js',
    'vision_wasm_nosimd_internal.wasm',
  ];
  for (const f of files) {
    copyFileSync(resolve(src, f), resolve(dst, f));
    console.log(`Copied ${f}`);
  }
}

// 2. Download model file
function downloadModel() {
  return new Promise((resolve, reject) => {
    const dst = resolve(root, 'public/models/hand_landmarker.task');
    ensureDir(dirname(dst));
    if (existsSync(dst)) {
      console.log('hand_landmarker.task already exists, skipping download.');
      return resolve();
    }
    const url =
      'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task';
    console.log('Downloading hand_landmarker.task (~7.5 MB)...');
    const file = createWriteStream(dst);
    get(url, (res) => {
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        console.log('Downloaded hand_landmarker.task');
        resolve();
      });
    }).on('error', reject);
  });
}

copyWasm();
await downloadModel();
console.log('\nSetup complete. Run `npm run dev` to start.');
