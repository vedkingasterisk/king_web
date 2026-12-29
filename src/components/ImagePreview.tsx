import { useRef, useState, type ReactNode } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";

export function ImagePreview({ src, alt, children, className }: {
  src: string; alt: string; children: ReactNode; className: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  return <>
    <button type="button" aria-haspopup="dialog" className={className}
      onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
      {children}
    </button>
    <dialog ref={dialog} aria-label={alt} className="image-preview" data-lenis-prevent=""
      onTouchStart={e => e.stopPropagation()} onTouchEnd={e => e.stopPropagation()}
      onKeyDown={e => e.stopPropagation()}
      onClose={() => { setOpen(false); setZoom(false); }}
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      {open && <>
        <div className="preview-tools">
          <span>{alt}</span>
          <button type="button" aria-label={zoom ? "Fit image" : "Zoom in"} onClick={() => setZoom(!zoom)}>
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
          <button autoFocus type="button" aria-label="Close image" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <div className="preview-body" key={String(zoom)} tabIndex={0}>
          <img src={src} alt={alt} data-zoom={zoom} onClick={() => setZoom(!zoom)} />
        </div>
      </>}
    </dialog>
  </>;
}
