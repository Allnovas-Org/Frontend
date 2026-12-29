import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Mic, Paperclip, Send, Square, X } from 'lucide-react';
import { attachmentSize, type OutgoingAttachment } from '../../../../services/messaging.service';

interface MessageInputProps {
  confirmedIds: string[];
  onSend: (body: string, attachments: OutgoingAttachment[], id: string, signal: AbortSignal, progress: (value: number) => void) => Promise<boolean>;
}

const maxDurationSetting = Number(import.meta.env.VITE_MESSAGING_VOICE_MAX_SECONDS);
const MAX_SECONDS = Number.isFinite(maxDurationSetting) && maxDurationSetting > 0 ? maxDurationSetting : 300;
const ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.psd,.ai,.jpg,.jpeg,.png,.gif,.webp,.svg,.mp3,.wav,.ogg,.oga,.webm,.mp4,.mov,.m4a';
const PHOTO_ACCEPT = '.jpg,.jpeg,.png,.gif,.webp';

const SelectedFile: React.FC<{ item: OutgoingAttachment; remove: () => void; disabled: boolean }> = ({ item, remove, disabled }) => {
  const [url, setUrl] = useState('');
  const [previewError, setPreviewError] = useState(false);
  useEffect(() => {
    if (!item.file.type.startsWith('image/') || item.file.type === 'image/svg+xml') return;
    const objectUrl = URL.createObjectURL(item.file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [item]);
  return <div className="flex items-center gap-2 text-xs bg-gray-50 rounded p-2">
    {url && <img src={url} alt="" className="w-10 h-10 object-cover rounded" onError={() => { setUrl(''); setPreviewError(true); }} />}
    <span className="break-all">{item.file.name} ({attachmentSize(item.file.size)})</span>
    {previewError && <span role="alert" className="text-red-700">Preview unavailable; the image may be corrupt or unsupported.</span>}
    <button type="button" disabled={disabled} onClick={remove} aria-label={`Remove ${item.file.name}`}><X className="w-4 h-4" /></button>
  </div>;
};

const MessageInput: React.FC<MessageInputProps> = ({ onSend, confirmedIds }) => {
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState<OutgoingAttachment[]>([]);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [recording, setRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [voiceUrl, setVoiceUrl] = useState('');
  const [voiceBlob, setVoiceBlob] = useState<Blob>();
  const [voiceExt, setVoiceExt] = useState('');
  const [starting, setStarting] = useState(false);
  const upload = useRef<AbortController | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const discard = useRef(false);
  const mounted = useRef(true);
  const timer = useRef<number | null>(null);
  const id = useRef<string | null>(null);
  const filesInput = useRef<HTMLInputElement>(null);
  const photosInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      upload.current?.abort();
      discard.current = true;
      if (recorder.current?.state !== 'inactive') recorder.current?.stop();
      stream.current?.getTracks().forEach((track) => track.stop());
      if (timer.current !== null) window.clearInterval(timer.current);
    };
  }, []);
  useEffect(() => {
    if (!voiceBlob) { setVoiceUrl(''); return; }
    const url = URL.createObjectURL(voiceBlob);
    setVoiceUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [voiceBlob]);

  // Reconcile only the exact server-confirmed draft.
  useEffect(() => {
    const currentId = id.current;
    if (!currentId || !confirmedIds.includes(currentId)) return;

    const controller = upload.current;

    id.current = null;
    upload.current = null;

    controller?.abort();

    setMessage('');
    setFiles([]);
    setVoiceBlob(undefined);
    setProgress(0);
    setError('');
    setSending(false);
  }, [confirmedIds]);

  const changeDraft = () => { id.current = null; };
  const chooseFiles = (selected: FileList | null) => {
    if (!selected?.length) return;
    changeDraft();
    setFiles((previous) => [...previous, ...Array.from(selected, (file) => ({ file, voice: false }))]);
  };
  const stopRecording = (cancel = false) => {
    discard.current = cancel;
    if (recorder.current && recorder.current.state !== 'inactive') recorder.current.stop();
  };
  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
      setError('Voice recording is not supported in this browser.');
      return;
    }
    const format = [
      { type: 'audio/webm;codecs=opus', ext: 'webm' },
      { type: 'audio/ogg;codecs=opus', ext: 'ogg' },
      { type: 'audio/mp4', ext: 'm4a' },
    ].find((candidate) => MediaRecorder.isTypeSupported(candidate.type));
    if (!format) { setError('No supported voice recording format is available.'); return; }
    setError('');
    setStarting(true);
    try {
      const currentStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) { currentStream.getTracks().forEach((track) => track.stop()); return; }
      stream.current = currentStream;
      const currentRecorder = new MediaRecorder(currentStream, { mimeType: format.type });
      recorder.current = currentRecorder;
      const chunks: Blob[] = [];
      discard.current = false;
      currentRecorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      currentRecorder.onerror = () => { discard.current = true; if (mounted.current) setError('Recording failed. Please try again.'); };
      currentRecorder.onstop = () => {
        currentStream.getTracks().forEach((track) => track.stop());
        stream.current = null;
        recorder.current = null;
        if (timer.current !== null) window.clearInterval(timer.current);
        timer.current = null;
        if (!mounted.current) return;
        setRecording(false);
        if (!discard.current && chunks.length) {
          changeDraft();
          setVoiceBlob(new Blob(chunks, { type: currentRecorder.mimeType || format.type }));
          setVoiceExt(format.ext);
        } else if (!discard.current) setError('Recording was empty. Please try again.');
      };
      currentRecorder.start();
      setDuration(0);
      setRecording(true);
      const started = Date.now();
      timer.current = window.setInterval(() => {
        const seconds = Math.floor((Date.now() - started) / 1000);
        setDuration(Math.min(seconds, MAX_SECONDS));
        if (seconds >= MAX_SECONDS) stopRecording();
      }, 250);
    } catch {
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = null;
      recorder.current = null;
      setError('Microphone access or recording failed. Check permission and try again.');
    } finally {
      if (mounted.current) setStarting(false);
    }
  };

  const handleSend = async () => {
    const body = message.trim();
    const outgoing = voiceBlob ? [...files, { file: new File([voiceBlob], `voice-note.${voiceExt}`, { type: voiceBlob.type }), voice: true }] : files;
    if ((!body && !outgoing.length) || upload.current || recording || starting) return;
    if (!id.current && !globalThis.crypto?.randomUUID) {
      setError('Sending requires a secure browser connection.');
      return;
    }
    const controller = new AbortController();
    upload.current = controller;
    id.current ||= crypto.randomUUID();
    setSending(true);
    setProgress(0);
    try {
      const sent = await onSend(
        body,
        outgoing,
        id.current,
        controller.signal,
        (value) => {
          if (mounted.current && upload.current === controller) {
            setProgress(value);
          }
        },
      );

      if (
        sent &&
        mounted.current &&
        upload.current === controller
      ) {
        setMessage('');
        setFiles([]);
        setVoiceBlob(undefined);
        id.current = null;
      }
    } catch {
      if (mounted.current && upload.current === controller) {
        setError('Sending could not be confirmed. Please retry the unchanged message.');
      }
    } finally {
      // An older request must never reset a newer sending attempt.
      if (upload.current === controller) {
        upload.current = null;
        if (mounted.current) {
          setSending(false);
          setProgress(0);
        }
      }
    }
  };
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void handleSend(); }
  };
  return (
    <div className="nova-composer-body bg-white p-3 sm:p-4 shrink-0">
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {files.length > 0 && <div className="flex flex-wrap gap-2 mb-2">{files.map((item, index) =>
        <SelectedFile key={`${item.file.name}-${index}`} item={item} disabled={sending} remove={() => { changeDraft(); setFiles((previous) => previous.filter((_, i) => i !== index)); }} />
      )}</div>}
      {voiceUrl && <div className="flex items-center gap-2 mb-2">
        <audio controls src={voiceUrl} className="max-w-[75%]" />
        <button type="button" disabled={sending} onClick={() => { changeDraft(); setVoiceBlob(undefined); }} aria-label="Remove voice note"><X className="w-4 h-4" /></button>
      </div>}
      {recording && <div className="nova-recording flex items-center gap-3 mb-2 text-sm text-red-700">
        Recording {Math.floor(duration / 60)}:{String(duration % 60).padStart(2, '0')}
        <button type="button" onClick={() => stopRecording()} className="underline">Stop</button>
        <button type="button" onClick={() => stopRecording(true)} className="underline">Cancel</button>
      </div>}
      {sending && (
        <div role="status" aria-live="polite"
          className="flex items-center gap-3 mb-3 px-3 py-2 rounded-xl bg-purple-50 text-sm text-purple-900">
          <span aria-hidden="true"
            className="h-4 w-4 rounded-full border-2 border-purple-200 border-t-purple-700 motion-safe:animate-spin" />
          <span className="flex-1">
            {files.length > 0 || voiceBlob
              ? progress >= 100
                ? 'Processing attachment...'
                : `Uploading attachment... ${progress}%`
              : 'Sending message...'}
          </span>
          <button type="button"
            onClick={() => upload.current?.abort()}
            className="rounded-lg px-3 py-1 text-xs font-medium hover:bg-purple-100">
            Cancel
          </button>
        </div>
      )}
      <div className="nova-composer-controls flex flex-wrap sm:flex-nowrap items-end gap-1 sm:gap-2 p-2">
        <input ref={filesInput} type="file" multiple accept={ACCEPT} className="hidden" onChange={(event) => { chooseFiles(event.target.files); event.target.value = ''; }} />
        <input ref={photosInput} type="file" multiple accept={PHOTO_ACCEPT} className="hidden" onChange={(event) => { chooseFiles(event.target.files); event.target.value = ''; }} />
        <button type="button" disabled={sending} onClick={() => filesInput.current?.click()} aria-label="Attach files" className="p-2 rounded-xl hover:bg-purple-100 text-gray-600"><Paperclip className="w-5 h-5" /></button>
        <button type="button" disabled={sending} onClick={() => photosInput.current?.click()} aria-label="Add photos" className="p-2 rounded-xl hover:bg-purple-100 text-gray-600"><ImagePlus className="w-5 h-5" /></button>
        <button type="button" disabled={sending || starting || Boolean(voiceBlob)} onClick={() => recording ? stopRecording() : void startRecording()} aria-label={recording ? 'Stop recording' : 'Record voice note'} className="p-2 rounded-xl hover:bg-purple-100 text-gray-600">{recording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}</button>
        <textarea rows={1} maxLength={10000} disabled={sending} aria-label="Message" value={message} onChange={(event) => { changeDraft(); setMessage(event.target.value); }} onKeyDown={handleKeyDown} placeholder="Type a message..." className="flex-1 min-w-[100px] resize-none px-3 py-2.5 max-h-32 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
        <button type="button" onClick={() => void handleSend()} disabled={(!message.trim() && !files.length && !voiceBlob) || sending || recording || starting} className="nova-send-button p-3 bg-[#650b83] hover:bg-[#4c0863] disabled:bg-gray-200 rounded-full transition-colors flex-shrink-0" aria-label="Send message"><Send className="w-5 h-5 text-white" /></button>
      </div>
    </div>
  );
};

export default MessageInput;
