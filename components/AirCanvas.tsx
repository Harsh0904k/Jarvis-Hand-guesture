
import React, { useRef, useEffect, forwardRef, useImperativeHandle, useState } from 'react';
import { HandTrackingData } from '../types';

interface AirCanvasProps {
  data: HandTrackingData;
  color: string;
  isActive: boolean;
}

export interface AirCanvasRef {
  clear: () => void;
}

const AirCanvas = forwardRef<AirCanvasRef, AirCanvasProps>(({ data, color, isActive }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const prevPosRef = useRef<{ x: number, y: number } | null>(null);
  
  // Smoothing state to reduce jitter
  const smoothedPosRef = useRef<{ x: number, y: number }>({ x: 0, y: 0 });
  const [cursor, setCursor] = useState<{ x: number, y: number, visible: boolean }>({ x: 0, y: 0, visible: false });

  // Smoothing factor (0 to 1). Lower = smoother but more lag.
  const LERP_FACTOR = 0.35;

  useImperativeHandle(ref, () => ({
    clear: () => {
      if (ctxRef.current && canvasRef.current) {
        ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  }));

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctxRef.current = ctx;
    }

    const handleResize = () => {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      tempCanvas.getContext('2d')?.drawImage(canvas, 0, 0);
      
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      if (ctxRef.current) {
        ctxRef.current.lineCap = 'round';
        ctxRef.current.lineJoin = 'round';
        ctxRef.current.drawImage(tempCanvas, 0, 0);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isActive || !ctxRef.current || !canvasRef.current || data.hands.length === 0) {
      prevPosRef.current = null;
      setCursor(prev => ({ ...prev, visible: false }));
      return;
    }

    const hand = data.hands[0]; // Primary hand
    const indexTip = hand.points[8];
    const indexPip = hand.points[6];
    const middleTip = hand.points[12];
    const middlePip = hand.points[10];
    
    // Accuracy Improvement: Mirror and Smooth Coordinates
    const rawX = (1 - indexTip.x) * canvasRef.current.width;
    const rawY = indexTip.y * canvasRef.current.height;

    // Apply Exponential Moving Average (EMA) to reduce high-frequency noise/jitter
    smoothedPosRef.current.x += (rawX - smoothedPosRef.current.x) * LERP_FACTOR;
    smoothedPosRef.current.y += (rawY - smoothedPosRef.current.y) * LERP_FACTOR;

    const smoothX = smoothedPosRef.current.x;
    const smoothY = smoothedPosRef.current.y;

    // Update cursor for visual feedback
    setCursor({ x: smoothX, y: smoothY, visible: true });

    /**
     * Accuracy Improvement: Refined Gesture Detection
     * Drawing Trigger: 
     * 1. Index finger must be straight (Tip significantly above PIP).
     * 2. Middle finger must be bent (Tip below PIP or close to it).
     * This prevents accidental drawing while moving the whole hand or making a fist.
     */
    const isIndexStraight = indexTip.y < indexPip.y - 0.02; // Threshold to ensure it's intentional
    const isMiddleBent = middleTip.y > middlePip.y - 0.01;
    
    const isPointing = isIndexStraight && isMiddleBent;
    
    if (isPointing) {
      if (prevPosRef.current) {
        const ctx = ctxRef.current;
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 8; // Slightly thicker for better visibility
        ctx.shadowBlur = 12;
        ctx.shadowColor = color;
        ctx.moveTo(prevPosRef.current.x, prevPosRef.current.y);
        ctx.lineTo(smoothX, smoothY);
        ctx.stroke();
      }
      prevPosRef.current = { x: smoothX, y: smoothY };
    } else {
      // "Lift up the point" - stop the current path
      prevPosRef.current = null;
    }
  }, [data, color, isActive]);

  return (
    <>
      <canvas 
        ref={canvasRef} 
        className={`absolute inset-0 z-10 transition-opacity duration-500 pointer-events-none ${isActive ? 'opacity-100' : 'opacity-0'}`}
      />
      {/* Visual Cursor Preview */}
      {isActive && cursor.visible && (
        <div 
          className="fixed pointer-events-none z-50 rounded-full border-2 border-white/50 flex items-center justify-center transition-transform duration-75"
          style={{ 
            left: cursor.x, 
            top: cursor.y, 
            width: '20px', 
            height: '20px', 
            transform: 'translate(-50%, -50%)',
            boxShadow: `0 0 15px ${color}`,
            backgroundColor: `${color}33`
          }}
        >
          <div className="w-1 h-1 bg-white rounded-full" />
        </div>
      )}
    </>
  );
});

export default AirCanvas;
