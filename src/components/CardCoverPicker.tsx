import { useRef } from "react";
import { Image, Palette, X } from "lucide-react";
import { COVER_COLORS } from "@/types/kanban";

interface CardCoverPickerProps {
  currentColor?: string;
  currentImage?: string;
  onSelectColor: (color: string | undefined) => void;
  onSelectImage: (url: string | undefined) => void;
  onClose: () => void;
}

export function CardCoverPicker({
  currentColor,
  currentImage,
  onSelectColor,
  onSelectImage,
  onClose,
}: CardCoverPickerProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onSelectImage(url);
    onSelectColor(undefined);
    onClose();
  };

  return (
    <div className="absolute right-0 top-10 z-30 w-60 bg-card border border-border
      rounded-xl shadow-2xl p-4 space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Palette className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Cover
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-0.5 rounded hover:bg-muted transition-colors"
        >
          <X className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </div>

      {/* Color swatches */}
      <div>
        <p className="text-[11px] text-muted-foreground mb-2">Colors</p>
        <div className="grid grid-cols-5 gap-1.5">
          {COVER_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => { onSelectColor(color); onSelectImage(undefined); onClose(); }}
              className="h-8 w-full rounded-md ring-2 transition-all duration-150 hover:scale-105"
              style={{
                backgroundColor: `hsl(${color})`,
                ringColor: currentColor === color ? `hsl(${color})` : "transparent",
                outline: currentColor === color ? `2px solid hsl(${color})` : "2px solid transparent",
                outlineOffset: "2px",
              }}
              title={`hsl(${color})`}
            />
          ))}
        </div>
      </div>

      {/* Image upload */}
      <div>
        <p className="text-[11px] text-muted-foreground mb-2">Upload image</p>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          onClick={() => fileRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2
            border-2 border-dashed border-border rounded-lg text-xs text-muted-foreground
            hover:border-primary hover:text-primary transition-colors"
        >
          <Image className="h-4 w-4" />
          Choose image
        </button>
        {currentImage && (
          <div className="mt-2 relative rounded-lg overflow-hidden h-16">
            <img
              src={currentImage}
              alt="Cover"
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => { onSelectImage(undefined); onClose(); }}
              className="absolute top-1 right-1 p-0.5 bg-black/60 rounded-full hover:bg-black/80"
            >
              <X className="h-3 w-3 text-white" />
            </button>
          </div>
        )}
      </div>

      {/* Remove cover */}
      {(currentColor || currentImage) && (
        <button
          onClick={() => {
            onSelectColor(undefined);
            onSelectImage(undefined);
            onClose();
          }}
          className="w-full text-xs text-destructive text-center py-1
            hover:underline transition-colors"
        >
          Remove cover
        </button>
      )}
    </div>
  );
}