import React from 'react';
import { IMAGES } from './data';
import { ChevronDown, X, Wifi, Battery, Signal } from 'lucide-react';

interface GalleryProps {
  onSelect: (url: string) => void;
}

export function Gallery({ onSelect }: GalleryProps) {
  return (
    <div className="flex flex-col h-full bg-[#1A1A1A] text-white">
      {/* Fake Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 text-xs font-medium">
        <span>8:00</span>
        <div className="flex items-center gap-1.5">
          <Signal className="w-4 h-4" />
          <Wifi className="w-4 h-4" />
          <Battery className="w-4 h-4" />
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center h-12 px-2 relative shrink-0">
        <button className="p-2 absolute left-2">
          <X className="w-6 h-6" />
        </button>
        <div className="flex-1 flex justify-center items-center gap-1">
          <span className="text-lg font-semibold">All</span>
          <div className="w-5 h-5 bg-[#333] rounded-full flex items-center justify-center">
            <ChevronDown className="w-3.5 h-3.5 text-gray-300" />
          </div>
        </div>
      </div>

      {/* Grid container with overflow-y-auto */}
      <div className="flex-1 overflow-y-auto bg-black">
        <div className="grid grid-cols-3 gap-[1px]">
          {IMAGES.map((url, i) => (
            <button
              key={i}
              className="relative aspect-square active:opacity-70 transition-opacity"
              onClick={() => onSelect(url)}
            >
              <img
                src={url}
                alt=""
                className="w-full h-full object-cover"
                draggable={false}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
