import React, { useRef, useState, useLayoutEffect, useEffect } from 'react';
import { motion, useMotionValue, animate, useAnimation } from 'motion/react';
import { useGesture } from '@use-gesture/react';
import { Wifi, Battery, Signal } from 'lucide-react';

interface CropProps {
  url: string;
  onCancel: () => void;
}

export function Crop({ url, onCancel }: CropProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const [imageSize, setImageSize] = useState({ w: 0, h: 0 });
  const [cropSize, setCropSize] = useState(0);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);

  const baseScale = useRef(1);

  // Initialize bounds
  useEffect(() => {
    if (!containerRef.current) return;
    const w = window.innerWidth;
    const size = w - 16; // Leaving 8px margin on each side? Or full width?
    // Design looks full width or minimal margin. Let's say standard padding.
    // The screenshot has a bit of padding around the circle.
    setCropSize(w - 32); 
  }, []);

  const initImage = (img: HTMLImageElement) => {
    const { naturalWidth, naturalHeight } = img;
    if (!naturalWidth || !naturalHeight) return;

    setImageSize({ w: naturalWidth, h: naturalHeight });
    
    // Fit image to cover the crop circle
    const s = Math.max(cropSize / naturalWidth, cropSize / naturalHeight);
    baseScale.current = s;
    scale.set(s);
    x.set(0);
    y.set(0);
  };

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    initImage(e.currentTarget);
  };

  useEffect(() => {
    if (imageRef.current && imageRef.current.complete) {
      initImage(imageRef.current);
    }
  }, [cropSize, url]);

  const calculateBounds = (currentScale: number) => {
    const currentW = imageSize.w * currentScale;
    const currentH = imageSize.h * currentScale;
    
    const maxBoundX = Math.max(0, (currentW - cropSize) / 2);
    const maxBoundY = Math.max(0, (currentH - cropSize) / 2);

    return { 
      minX: -maxBoundX, 
      maxX: maxBoundX, 
      minY: -maxBoundY, 
      maxY: maxBoundY 
    };
  };

  const rubberband = (val: number, min: number, max: number, elasticity = 0.15) => {
    if (val < min) return min - (min - val) * elasticity;
    if (val > max) return max + (val - max) * elasticity;
    return val;
  };

  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

  useGesture(
    {
      onDrag: ({ movement: [mx, my], active, lastOffset: [ox, oy], memo = [x.get(), y.get()] }) => {
        const { minX, maxX, minY, maxY } = calculateBounds(scale.get());
        
        let newX = memo[0] + mx;
        let newY = memo[1] + my;

        if (active) {
          x.set(rubberband(newX, minX, maxX, 0.25));
          y.set(rubberband(newY, minY, maxY, 0.25));
        } else {
          // snap back with a delicate spring
          animate(x, clamp(newX, minX, maxX), { type: 'spring', stiffness: 350, damping: 30, mass: 0.8 });
          animate(y, clamp(newY, minY, maxY), { type: 'spring', stiffness: 350, damping: 30, mass: 0.8 });
        }
        return memo;
      },
      onPinch: ({ offset: [s], distance: [d], active, memo }) => {
        // Pinch offsets scale relative to start
        const minS = baseScale.current;
        const maxS = baseScale.current * 4;
        
        if (active) {
          scale.set(rubberband(s, 0.05, maxS, 0.4));
        } else {
          const finalScale = clamp(s, minS, maxS);
          animate(scale, finalScale, { type: 'spring', stiffness: 350, damping: 30, mass: 0.8 });
          
          // Re-clamp X and Y based on new scale
          const { minX, maxX, minY, maxY } = calculateBounds(finalScale);
          animate(x, clamp(x.get(), minX, maxX), { type: 'spring', stiffness: 350, damping: 30, mass: 0.8 });
          animate(y, clamp(y.get(), minY, maxY), { type: 'spring', stiffness: 350, damping: 30, mass: 0.8 });
        }
      }
    },
    {
      target: containerRef,
      drag: { 
        from: () => [x.get(), y.get()],
        pointer: { keys: false } 
      },
      pinch: { 
        from: () => [scale.get(), 0],
        scaleBounds: () => ({ min: 0.05, max: baseScale.current * 4 }),
        modifierKey: null // prevent keyboard issues
      }
    }
  );

  return (
    <div className="flex flex-col h-full bg-black text-white relative overflow-hidden">
      {/* Fake Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 text-xs font-medium z-20 bg-black">
        <span>8:00</span>
        <div className="flex items-center gap-1.5">
          <Signal className="w-4 h-4" />
          <Wifi className="w-4 h-4" />
          <Battery className="w-4 h-4" />
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center h-12 relative shrink-0 z-20 w-full justify-center bg-black">
        <span className="text-[17px] font-semibold tracking-wide">Crop</span>
      </div>

      {/* Main Crop Area */}
      <div className="flex-1 flex items-center justify-center relative touch-none overflow-hidden z-0" ref={containerRef}>
        
        {/* The cropped image container */}
        <div 
          className="relative overflow-visible" 
          style={{ width: cropSize, height: cropSize }}
        >
          <motion.div
            className="absolute left-1/2 top-1/2"
            style={{ 
              x, y, scale,
              marginLeft: -imageSize.w / 2, 
              marginTop: -imageSize.h / 2,
              width: imageSize.w,
              height: imageSize.h,
              transformOrigin: 'center center'
            }}
          >
            <img 
              ref={imageRef}
              src={url} 
              alt="crop target" 
              onLoad={onImageLoad}
              draggable={false}
              className="w-full h-full object-cover select-none pointer-events-none"
            />
          </motion.div>
        </div>

        {/* Global Mask overlay */}
        <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
          {/* Inner circle border */}
          <div 
            className="absolute rounded-full border border-white/90"
            style={{ width: cropSize, height: cropSize, boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.7)' }}
          />
        </div>
      </div>

      {/* Footer / Actions */}
      <div className="shrink-0 px-6 py-8 flex items-center justify-center gap-4 z-20 bg-black">
        <button 
          onClick={onCancel}
          className="flex-1 max-w-[160px] py-3.5 rounded-full bg-[#333] text-white font-semibold active:scale-95 transition-transform"
        >
          Cancel
        </button>
        <button 
          className="flex-1 max-w-[160px] py-3.5 rounded-full bg-[#FF3366] text-white font-semibold active:scale-95 transition-transform"
        >
          Save
        </button>
      </div>
    </div>
  );
}
