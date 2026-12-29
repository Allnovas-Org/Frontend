import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function PreviewDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="preview-dialog-title" onCancel={(event) => { event.preventDefault(); onClose(); }} className="m-auto w-[min(90vw,445px)] rounded-2xl bg-white p-5 text-gray-900 shadow-xl backdrop:bg-black/35">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="preview-dialog-title" className="font-semibold">{title}</h2>
        <button type="button" aria-label="Close dialog" onClick={onClose} className="rounded p-1 focus-visible:outline-2 focus-visible:outline-purple-700"><X size={18} /></button>
      </div>
      {children}
    </dialog>
  );
}
