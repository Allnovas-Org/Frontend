import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, CaretDown, X } from "@phosphor-icons/react";
import { useCommunityState } from "../../../../pages/dashboard/community/communityState";
import { feedCategoryOptions } from "../../../../pages/dashboard/community/feed/data/mockFeedData";

interface PostComposerModalProps {
  entryPoint: "general" | "showcase";
  userName: string;
  avatarUrl?: string;
  recentImages?: string[];
  onClose: () => void;
}

export function PostComposerModal({ entryPoint, userName, avatarUrl, onClose }: PostComposerModalProps) {
  const { addPost } = useCommunityState();
  const [text, setText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [audience, setAudience] = useState("Everyone");
  const [group, setGroup] = useState("");
  const [menu, setMenu] = useState<"audience" | "group" | null>(null);
  const [category, setCategory] = useState("Design");
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dialogRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    inputRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        const controls = dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), textarea:not([disabled]), select:not([disabled]), input:not([disabled])");
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => { document.removeEventListener("keydown", handleKey); previousFocus?.focus(); };
  }, [onClose]);

  async function chooseImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.some((file) => !file.type.startsWith("image/") || file.size > 5 * 1024 * 1024)) {
      setError("Choose images of 5 MB or less. Files are previewed locally, not uploaded.");
      return;
    }
    if (files.length + images.length > 4) {
      setError("Choose up to four images.");
      return;
    }
    setError("");
    setReading(true);
    try {
      const results = await Promise.all(files.map((file) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error(`Could not read ${file.name}.`));
        reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
        reader.readAsDataURL(file);
      })));
      setImages((current) => [...current, ...results]);
    } catch (reason) {
      setError(reason instanceof Error ? `${reason.message} Please try again.` : "Could not read images. Please try again.");
    } finally {
      setReading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) {
      setError("Write a post before adding it to the preview.");
      return;
    }
    if (audience === "Community" && !group) {
      setError("Choose a group for the community audience.");
      return;
    }
    addPost(text.trim(), images, category);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/45 p-0 sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form ref={dialogRef} role="dialog" aria-modal="true" aria-label={entryPoint === "showcase" ? "Share your work" : "Create a post"} onSubmit={submit} className="flex h-[90dvh] w-full flex-col overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:h-[min(80vh,680px)] sm:max-w-3xl sm:rounded-xl sm:p-7">
        <div className="flex items-start gap-3">
          {avatarUrl ? <img src={avatarUrl} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-sm font-semibold text-[#7800B3]">AA</span>}
          <div className="relative">
            <button type="button" onClick={() => setMenu(menu === "audience" ? null : "audience")} aria-expanded={menu === "audience"} className="flex items-center gap-2 text-sm font-semibold text-gray-900">{userName} <CaretDown size={14} /></button>
            <p className="text-xs text-gray-500">{group && audience === "Community" ? group : audience}</p>
            {menu && <div className="absolute left-0 top-12 z-10 w-52 rounded-lg border border-violet-100 bg-white p-3 shadow-lg">
              <p className="mb-2 text-sm font-semibold">{menu === "audience" ? "Choose audience" : "Select group"}</p>
              {(menu === "audience" ? ["Everyone", "Your followers", "Community"] : ["Founder", "UI/UX Design", "Backend"]).map((option) => <button key={option} type="button" onClick={() => {
                if (menu === "audience") { setAudience(option); setGroup(""); setMenu(option === "Community" ? "group" : null); }
                else { setGroup(option); setMenu(null); }
              }} className="block w-full rounded-md px-2 py-2 text-left text-sm hover:bg-violet-50">{option}</button>)}
            </div>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="ml-auto rounded p-1 text-slate-500 hover:bg-gray-100"><X size={20} /></button>
        </div>
        <textarea ref={inputRef} value={text} onChange={(event) => setText(event.target.value)} placeholder="What do you want to talk about?" aria-label="Post content" className="mt-5 min-h-40 w-full flex-1 resize-none border-0 text-sm outline-none" />
        <div className="flex flex-wrap gap-2">
          <label className="flex h-16 w-16 cursor-pointer items-center justify-center rounded border border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100 focus-within:ring-2 focus-within:ring-[#7800B3]"><Camera size={22} /><span className="sr-only">Choose images</span><input type="file" accept="image/*" multiple disabled={reading} onChange={chooseImages} className="sr-only" /></label>
          {images.map((image, index) => <div key={`${index}-${image.slice(-32)}`} className="relative h-16 w-16"><img src={image} alt={`Attachment ${index + 1}`} className="h-full w-full rounded object-cover" /><button type="button" onClick={() => setImages((current) => current.filter((_, i) => i !== index))} aria-label={`Remove image ${index + 1}`} className="absolute right-0 top-0 rounded bg-white p-1"><X size={12} /></button></div>)}
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <label className="text-xs text-gray-600">Category<select value={category} onChange={(event) => setCategory(event.target.value)} className="ml-2 rounded border border-gray-200 bg-white p-2 text-sm">{feedCategoryOptions.slice(1).map((option) => <option key={option}>{option}</option>)}</select></label>
          <button type="submit" disabled={reading} className="rounded-lg bg-[#7800B3] px-6 py-2 text-sm font-medium text-white hover:bg-[#5C0090] disabled:opacity-50">{reading ? "Preparing images..." : "Add to preview"}</button>
        </div>
        {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
        <p className="mt-3 text-xs text-gray-500">Preview only: posts, audience and images are not sent or saved to a service.{entryPoint === "showcase" && " Your draft appears in the feed, not the showcase gallery."}</p>
      </form>
    </div>
  );
}
