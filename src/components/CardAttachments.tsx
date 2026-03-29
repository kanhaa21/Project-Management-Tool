import { useRef } from "react";
import { Paperclip, Download, Trash2, FileText, Image, Film, Music, File } from "lucide-react";
import { Attachment } from "@/types/kanban";

interface CardAttachmentsProps {
  attachments: Attachment[];
  onAdd: (attachment: Attachment) => void;
  onRemove: (id: string) => void;
}

function fileIcon(type: string) {
  if (type.startsWith("image/")) return Image;
  if (type.startsWith("video/")) return Film;
  if (type.startsWith("audio/")) return Music;
  if (type.includes("pdf") || type.includes("text")) return FileText;
  return File;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

export function CardAttachments({ attachments, onAdd, onRemove }: CardAttachmentsProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      const attachment: Attachment = {
        id: Math.random().toString(36).slice(2, 9),
        name: file.name,
        url,
        type: file.type,
        size: file.size,
        addedAt: new Date().toISOString(),
      };
      onAdd(attachment);
    });
    // reset so same file can be re-added
    e.target.value = "";
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Paperclip className="h-5 w-5 text-muted-foreground shrink-0" />
          <h4 className="font-semibold text-sm">Attachments</h4>
          {attachments.length > 0 && (
            <span className="text-xs bg-muted px-1.5 py-0.5 rounded-full
              text-muted-foreground font-medium">
              {attachments.length}
            </span>
          )}
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs
            bg-muted hover:bg-muted/70 text-muted-foreground hover:text-foreground
            transition-colors font-medium"
        >
          <Paperclip className="h-3.5 w-3.5" />
          Attach
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {attachments.length === 0 ? (
        <div
          onClick={() => fileRef.current?.click()}
          className="ml-7 flex flex-col items-center justify-center gap-2 py-6
            border-2 border-dashed border-border rounded-lg cursor-pointer
            hover:border-primary hover:bg-muted/30 transition-all group"
        >
          <Paperclip className="h-6 w-6 text-muted-foreground group-hover:text-primary
            transition-colors" />
          <p className="text-xs text-muted-foreground group-hover:text-foreground
            transition-colors">
            Drop files here or click to upload
          </p>
        </div>
      ) : (
        <div className="ml-7 space-y-2">
          {attachments.map((att) => {
            const Icon = fileIcon(att.type);
            const isImage = att.type.startsWith("image/");
            return (
              <div
                key={att.id}
                className="flex items-center gap-3 p-2 rounded-lg border border-border
                  hover:bg-muted/40 transition-colors group"
              >
                {/* Thumbnail or icon */}
                <div className="h-12 w-16 rounded-md overflow-hidden shrink-0
                  bg-muted flex items-center justify-center">
                  {isImage ? (
                    <img
                      src={att.url}
                      alt={att.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Icon className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{att.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatSize(att.size)} · Added {formatDate(att.addedAt)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100
                  transition-opacity shrink-0">
                  <a
                    href={att.url}
                    download={att.name}
                    className="p-1.5 rounded-md hover:bg-muted transition-colors"
                    title="Download"
                  >
                    <Download className="h-3.5 w-3.5 text-muted-foreground" />
                  </a>
                  <button
                    onClick={() => onRemove(att.id)}
                    className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors"
                    title="Remove"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Add more */}
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full flex items-center justify-center gap-1.5 py-2
              border border-dashed border-border rounded-lg text-xs text-muted-foreground
              hover:border-primary hover:text-primary transition-colors"
          >
            <Paperclip className="h-3.5 w-3.5" />
            Add another file
          </button>
        </div>
      )}
    </div>
  );
}