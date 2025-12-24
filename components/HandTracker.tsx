
import React, { useEffect, useRef } from 'react';
import { HandTrackingData } from '../types';

interface HandTrackerProps {
  onUpdate: (data: HandTrackingData) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let handsDetector: any = null;
    let camera: any = null;

    const loadMediaPipe = async () => {
      const scripts = [
        'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js',
        'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js'
      ];

      for (const src of scripts) {
        if (!document.querySelector(`script[src="${src}"]`)) {
          await new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            document.head.appendChild(script);
          });
        }
      }

      const Hands = (window as any).Hands;
      const Camera = (window as any).Camera;
      if (!Hands || !Camera) return;

      handsDetector = new Hands({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });

      handsDetector.setOptions({
        maxNumHands: 2,
        modelComplexity: 1, // 1 is heavy/accurate, 0 is light.
        minDetectionConfidence: 0.75,
        minTrackingConfidence: 0.75
      });

      handsDetector.onResults((results: any) => {
        const handsData: HandTrackingData = { hands: [] };

        if (results.multiHandLandmarks && results.multiHandedness) {
          results.multiHandLandmarks.forEach((landmarks: any[], index: number) => {
            handsData.hands.push({
              points: landmarks.map(p => ({ x: p.x, y: p.y, z: p.z })),
              label: results.multiHandedness[index].label,
              score: results.multiHandedness[index].score
            });
          });
        }

        onUpdate(handsData);
      });

      if (videoRef.current) {
        camera = new Camera(videoRef.current, {
          onFrame: async () => {
            if (videoRef.current) await handsDetector.send({ image: videoRef.current });
          },
          width: 640,
          height: 480
        });
        camera.start();
      }
    };

    loadMediaPipe();
    return () => {
      if (camera) camera.stop();
      if (handsDetector) handsDetector.close();
    };
  }, [onUpdate]);

  return (
    <div id="video-container" className="z-20 pointer-events-none opacity-30 grayscale sepia hue-rotate-[160deg] contrast-125">
      <video ref={videoRef} className="w-full h-full object-cover" playsInline />
    </div>
  );
};

export default HandTracker;
