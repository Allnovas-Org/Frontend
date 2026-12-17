import React, { useEffect, useRef, useState } from 'react';
import { Download, FileText, X, Play, Image as ImageIcon, Mic, Video } from 'lucide-react';
import { attachmentSize, getAttachment, type MessagingAttachment } from '../../../../services/messaging.service';

interface Props {
  conversationId: string;
  attachment: MessagingAttachment;
}

const AttachmentItem: React.FC<Props> = ({ conversationId, attachment }) => {
  const [preview, setPreview] = useState<string>();
  const [media, setMedia] = useState<string>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const mediaUrl = useRef<string | undefined>(undefined);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    if (attachment.kind !== 'image') return;
    const controller = new AbortController();
    let url: string | undefined;
    getAttachment(conversationId, attachment.id, true, controller.signal)
      .then((blob) => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(blob);
        setPreview(url);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Image preview is unavailable.');
      });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [attachment.id, attachment.kind, conversationId]);

  useEffect(() => () => {
    request.current?.abort();
    if (mediaUrl.current) URL.revokeObjectURL(mediaUrl.current);
  }, []);

  const loadMedia = async () => {
    setBusy(true);
    setError('');
    const controller = new AbortController();
    request.current = controller;
    try {
      const blob = await getAttachment(conversationId, attachment.id, false, controller.signal);
      if (controller.signal.aborted) return;
      const url = URL.createObjectURL(new Blob([blob], { type: attachment.content_type }));
      mediaUrl.current = url;
      setMedia(url);
    } catch {
      if (!controller.signal.aborted) setError('Could not load this attachment.');
    } finally {
      if (!controller.signal.aborted) setBusy(false);
      if (request.current === controller) request.current = null;
    }
  };
  const download = async () => {
    setBusy(true);
    setError('');
    const controller = new AbortController();
    request.current = controller;
    try {
      const blob = await getAttachment(conversationId, attachment.id, false, controller.signal);
      if (controller.signal.aborted) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.original_name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      if (!controller.signal.aborted) setError('Could not download this attachment.');
    } finally {
      if (!controller.signal.aborted) setBusy(false);
      if (request.current === controller) request.current = null;
    }
  };

  return (
    <div className="nova-message-attachment my-2 rounded-xl border border-gray-200 bg-white p-3 text-gray-800 max-w-sm min-w-0">
      {attachment.kind === 'image' && preview && (
        <button type="button" onClick={() => setExpanded(true)} aria-label={`Enlarge ${attachment.original_name}`}>
          <img src={preview} alt={attachment.original_name} className="max-h-64 w-full rounded-lg object-contain" onError={() => setError('Image preview is unavailable.')} />
        </button>
      )}
      {(attachment.kind === 'audio' || attachment.kind === 'video') && (
        media ? (
          attachment.kind === 'audio'
            ? <audio controls src={media} className="max-w-full" onError={() => setError('This audio format cannot be played.')} />
            : <video controls src={media} className="max-w-full max-h-56" onError={() => setError('This video format cannot be played.')} />
        ) : (
          <button type="button" disabled={busy} onClick={() => void loadMedia()} className="flex items-center gap-2 rounded-xl bg-purple-50 px-4 py-3 text-sm font-medium text-[#650b83]">
            <Play className="w-4 h-4" /> {busy ? 'Loading...' : attachment.kind === 'audio' ? 'Play voice / audio' : 'Play video'}
          </button>
        )
      )}
      <div className="flex items-center gap-2 mt-1">
        <div className="p-2 rounded-lg bg-purple-50 text-[#650b83] shrink-0">{attachment.kind === "image" ? <ImageIcon className="w-5 h-5" /> : attachment.kind === "audio" ? <Mic className="w-5 h-5" /> : attachment.kind === "video" ? <Video className="w-5 h-5" /> : <FileText className="w-5 h-5" />}</div>
        <span className="text-xs break-words min-w-0 flex-1">{attachment.original_name} ({attachmentSize(attachment.size)})</span>
        <button type="button" disabled={busy} onClick={() => void download()} aria-label={`Download ${attachment.original_name}`} className="p-2 rounded-lg hover:bg-purple-50 text-[#650b83]">
          <Download className="w-4 h-4" />
        </button>
      </div>
      {error && <p role="alert" className="text-xs text-red-700 mt-1">{error}</p>}
      {expanded && preview && (
        <div role="dialog" aria-modal="true" aria-label="Image preview" className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4">
          <button type="button" onClick={() => setExpanded(false)} aria-label="Close image preview" className="absolute top-4 right-4 p-2 text-white">
            <X className="w-6 h-6" />
          </button>
          <img src={preview} alt={attachment.original_name} className="max-w-full max-h-full object-contain" />
        </div>
      )}
    </div>
  );
};

export default AttachmentItem;
