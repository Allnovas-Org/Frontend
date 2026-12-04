import React, { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import { api } from "../../lib/axios";

const endpoint = "/freelance/cover-photo/";
export default function CoverPhoto({ userId }: { userId?: string }) {
  const [image, setImage] = useState<Blob | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!userId) return;
    let active = true;
    api.get<Blob>(endpoint, { responseType: "blob" }).then(r => { if (active) setImage(r.data); }).catch(e => { if (active && e.status !== 404) setError("Could not load your cover photo. Refresh to retry."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId]);
  useEffect(() => {
    const source = file || image;
    if (!source) { setUrl(""); return; }
    const next = URL.createObjectURL(source); setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file, image]);
  const save = async (remove = false) => {
    if (busy || (!remove && !file)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      if (remove) { await api.delete(endpoint); setImage(null); }
      else { const data = new FormData(); data.append("cover_photo", file!); await api.post(endpoint, data); setImage(file); }
      setFile(null); setEditing(false); setNotice(remove ? "Cover removed." : "Cover saved.");
    } catch { setError("Could not save your cover photo. Please try again."); }
    finally { setBusy(false); }
  };
  return <div className="relative w-full">
    <img src={url || "/images/applicants/prof-banner.png"} alt="Profile cover" className="w-full h-40 sm:h-52 object-cover rounded-2xl" />
    {userId && <div className="absolute z-20 top-4 right-4 flex flex-col items-end gap-2 max-w-[90%]">
      <button type="button" disabled={loading || busy} onClick={() => { setEditing(!editing); setFile(null); setError(""); }} className="flex items-center gap-2 bg-white text-[#650b83] rounded-xl px-4 py-2 shadow font-medium"><Camera size={17}/> Edit cover</button>
      {editing && <div className="bg-white border border-gray-100 rounded-2xl shadow-xl p-5 w-80 max-w-full space-y-3"><p className="text-sm font-semibold">Change cover photo</p><p className="text-xs text-gray-500">JPG or PNG, up to 5 MB. Recommended 1600 x 400.</p>{url && <img src={url} alt="Cover preview" className="w-full h-24 object-cover rounded-lg"/>}<input aria-label="Choose cover photo" type="file" accept="image/jpeg,image/png" disabled={busy} className="w-full text-xs file:mr-2 file:border-0 file:rounded-lg file:bg-purple-50 file:text-[#650b83] file:p-2" onChange={e => { const next = e.currentTarget.files?.[0]; e.currentTarget.value = ""; if (!next) return; if (!/\.(jpe?g|png)$/i.test(next.name) || next.size > 5*1024*1024) { setError("Choose a JPG or PNG under 5 MB."); return; } setError(""); setFile(next); }}/><div className="flex flex-wrap gap-2"><button type="button" disabled={!file || busy} onClick={() => void save()} className="bg-[#650b83] text-white rounded-lg px-3 py-2 text-sm disabled:opacity-50">{busy ? "Saving..." : "Save cover"}</button><button type="button" disabled={busy} onClick={() => { setFile(null); setEditing(false); setError(""); }} className="text-sm px-2">Cancel</button>{image && <button type="button" disabled={busy} onClick={() => void save(true)} className="text-red-700 text-sm">Remove cover</button>}</div></div>}
      {error && <p role="alert" className="bg-white rounded-lg p-2 text-red-700 text-sm">{error}</p>}{notice && <p role="status" className="bg-white rounded-lg p-2 text-sm">{notice}</p>}
    </div>}
  </div>;
}
