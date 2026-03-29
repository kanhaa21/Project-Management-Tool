import { Palette, Image as ImageIcon, X, Check } from "lucide-react";
import { BOARD_BACKGROUNDS, BOARD_BACKGROUND_IMAGES } from "@/types/kanban";

interface BoardBackgroundPickerProps {
  currentBackground: string;
  currentBackgroundType?: "gradient" | "solid" | "image";
  currentBackgroundImage?: string;
  onSelectColor: (color: string) => void;
  onSelectImage: (url: string) => void;
  onClose: () => void;
}

export function BoardBackgroundPicker({
  currentBackground,
  currentBackgroundType,
  currentBackgroundImage,
  onSelectColor,
  onSelectImage,
  onClose,
}: BoardBackgroundPickerProps) {
  return (
    <div
      className="absolute right-0 top-10 z-[200] w-72
        bg-[#2c333a] rounded-xl shadow-2xl border border-white/10 overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <span className="text-sm font-semibold text-white">Board Background</span>
        <button
          onClick={onClose}
          className="p-0.5 rounded hover:bg-white/10 transition-colors"
        >
          <X className="h-4 w-4 text-gray-400" />
        </button>
      </div>

      <div className="p-4 space-y-5">

        {/* ── COLORS ─────────────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center gap-1.5 mb-2.5">
            <Palette className="h-3.5 w-3.5 text-gray-400" />
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
              Colors
            </p>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {BOARD_BACKGROUNDS.map((color) => {
              const active = currentBackground === color && currentBackgroundType !== "image";
              return (
                <button
                  key={color}
                  onClick={() => { onSelectColor(color); onClose(); }}
                  className="relative h-12 rounded-lg overflow-hidden ring-2 transition-all
                    duration-150 hover:scale-105 hover:shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, hsl(${color}), hsl(${color} / 0.6))`,
                    ringColor: active ? "white" : "transparent",
                    outline: active ? "2px solid white" : "2px solid transparent",
                    outlineOffset: "2px",
                  }}
                  title={`hsl(${color})`}
                >
                  {active && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check className="h-4 w-4 text-white drop-shadow" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── PHOTOS ─────────────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center gap-1.5 mb-2.5">
            <ImageIcon className="h-3.5 w-3.5 text-gray-400" />
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
              Photos
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {BOARD_BACKGROUND_IMAGES.map((url) => {
              const active = currentBackgroundImage === url;
              return (
                <button
                  key={url}
                  onClick={() => { onSelectImage(url); onClose(); }}
                  className="relative h-14 rounded-lg overflow-hidden ring-2 transition-all
                    duration-150 hover:scale-105 hover:shadow-lg"
                  style={{
                    outline: active ? "2px solid white" : "2px solid transparent",
                    outlineOffset: "2px",
                  }}
                >
                  <img
                    src={url}
                    alt="Background option"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  {active && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <Check className="h-4 w-4 text-white drop-shadow" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}