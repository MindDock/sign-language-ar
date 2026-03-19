import { useEffect, useRef, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { initMediaPipe, detectHands, isReady, HAND_CONNECTIONS } from '../engine/mediapipe';
import { classifySign } from '../engine/signClassifier';
import { ParticleSystem } from '../engine/particles';
import { HandCanvas } from './HandCanvas';

const particleSystem = new ParticleSystem();

export function CameraView() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const fpsRef = useRef({ frames: 0, lastTime: 0 });

  const setCameraReady = useStore((s) => s.setCameraReady);
  const setMpReady = useStore((s) => s.setMpReady);
  const setCurrentSign = useStore((s) => s.setCurrentSign);
  const setHandsDetected = useStore((s) => s.setHandsDetected);
  const setFps = useStore((s) => s.setFps);
  const addToHistory = useStore((s) => s.addToHistory);
  const mirror = useStore((s) => s.mirror);
  const showEffects = useStore((s) => s.showEffects);

  const lastSignRef = useRef<string>('');
  const burstCooldownRef = useRef(0);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          facingMode: 'user',
        },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraReady(true);
      }
    } catch (err) {
      console.error('Camera access failed:', err);
    }
  }, [setCameraReady]);

  const processFrame = useCallback(
    (timestamp: number) => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || !isReady()) {
        animRef.current = requestAnimationFrame(processFrame);
        return;
      }

      const ctx = canvas.getContext('2d')!;
      const w = canvas.width;
      const h = canvas.height;

      // FPS counter
      fpsRef.current.frames++;
      if (timestamp - fpsRef.current.lastTime >= 1000) {
        setFps(fpsRef.current.frames);
        fpsRef.current.frames = 0;
        fpsRef.current.lastTime = timestamp;
      }

      // Detect hands
      const result = detectHands(video, Math.round(timestamp));

      // Clear canvas
      ctx.clearRect(0, 0, w, h);

      // Save context for mirror
      ctx.save();
      if (mirror) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }

      setHandsDetected(result.hands.length);

      if (result.hands.length > 0 && showEffects) {
        const dt = 1 / 60;
        particleSystem.update(dt);

        for (let i = 0; i < result.hands.length; i++) {
          const hand = result.hands[i];
          particleSystem.drawLandmarks(
            ctx,
            hand.landmarks,
            HAND_CONNECTIONS,
            w,
            h,
            i,
          );
        }

        particleSystem.draw(ctx, w, h);
      }

      // Classify signs from first hand
      if (result.hands.length > 0) {
        const signResult = classifySign(result.hands[0].landmarks);
        setCurrentSign(signResult);

        if (signResult && signResult.sign !== lastSignRef.current) {
          lastSignRef.current = signResult.sign;
          addToHistory(signResult);

          // Burst effect on new sign
          if (showEffects && timestamp - burstCooldownRef.current > 500) {
            const wrist = result.hands[0].landmarks[0];
            const px = mirror ? (1 - wrist.x) * w : wrist.x * w;
            const py = wrist.y * h;
            particleSystem.burst(px, py, 25);
            burstCooldownRef.current = timestamp;
          }
        }
      } else {
        setCurrentSign(null);
        lastSignRef.current = '';
      }

      ctx.restore();

      animRef.current = requestAnimationFrame(processFrame);
    },
    [mirror, showEffects, setCurrentSign, setHandsDetected, setFps, addToHistory],
  );

  useEffect(() => {
    (async () => {
      await startCamera();
      await initMediaPipe();
      setMpReady(true);
      animRef.current = requestAnimationFrame(processFrame);
    })();

    return () => {
      cancelAnimationFrame(animRef.current);
    };
  }, [startCamera, processFrame, setMpReady]);

  // Resize canvas to match video
  useEffect(() => {
    const resize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  return (
    <>
      <video
        ref={videoRef}
        className="fixed inset-0 w-full h-full object-cover"
        style={{ transform: mirror ? 'scaleX(-1)' : 'none' }}
        playsInline
        muted
      />
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 10 }}
      />
      <HandCanvas />
    </>
  );
}
