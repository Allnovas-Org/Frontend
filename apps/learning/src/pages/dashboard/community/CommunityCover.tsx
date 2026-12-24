import { useEffect, useRef, useState } from 'react';
import {
  Camera, ImagePlus, Move, Trash2, Users, X,
} from 'lucide-react';

import {
  communityProfileApi,
  type CommunityMemberProfile,
} from '../../../shared/api/learningCommunity';

import { SmartImage } from '../../../shared/components/SmartImage';

type Props = {
  profile: CommunityMemberProfile;
  onChange: (value: Partial<CommunityMemberProfile>) => void;
};

function coverUrl(profile: CommunityMemberProfile) {
  if (!profile.cover_path) return undefined;

  try {
    const origin = new URL(
      import.meta.env.VITE_API_URL ||
      'https://backend.allnovas.com'
    ).origin;

    const url = new URL(profile.cover_path, origin);

    const expected =
      `/api/v1/learning/community/members/${profile.id}/cover/`;

    if (
      url.origin !== origin ||
      url.pathname !== expected ||
      url.protocol !== 'https:'
    ) return undefined;

    return url.href;
  } catch {
    return undefined;
  }
}

function CoverLoading() {
  return (
    <div
      className="allnova-cover-loading"
      role="status"
      aria-label="Loading cover photo"
    />
  );
}

function Fallback() {
  return <div className="lcp-cover-fallback">
    <span>ALLNOVA PROFESSIONAL NETWORK</span>
    <h2>Learn. Connect. Grow.</h2>
    <div className="lcp-decoration">
      <Users size={110}/>
    </div>
  </div>;
}

export function CommunityCover({ profile, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const [editing, setEditing] = useState(false);
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState<string>();
  const [x, setX] = useState(profile.cover_position_x ?? 50);
  const [y, setY] = useState(profile.cover_position_y ?? 50);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const src = coverUrl(profile);

  useEffect(() => {
    if (!file) {
      setPreview(undefined);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const element = dialog.current;

    if (editing && element && !element.open) {
      element.showModal();
    } else if (!editing && element?.open) {
      element.close();
    }
  }, [editing]);

  function openEditor() {
    setFile(undefined);
    setX(profile.cover_position_x ?? 50);
    setY(profile.cover_position_y ?? 50);
    setError('');
    setEditing(true);
  }

  function closeEditor() {
    if (busy) return;

    setEditing(false);
    setFile(undefined);
    setError('');
  }

  function chooseFile(selected?: File) {
    if (!selected) return;

    setError('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(
      selected.type
    )) {
      setError('Choose a JPEG, PNG or WebP image.');
      return;
    }

    if (!selected.size || selected.size > 5 * 1024 * 1024) {
      setError('Choose an image smaller than 5 MB.');
      return;
    }

    setFile(selected);
    setX(50);
    setY(50);
  }

  async function save() {
    if (busy || (!file && !src)) return;

    setBusy(true);
    setError('');

    try {
      const result = file
        ? await communityProfileApi.uploadCover(
            profile.id, file, x, y
          )
        : await communityProfileApi.positionCover(
            profile.id, x, y
          );

      onChange(result);
      setEditing(false);
      setFile(undefined);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to save cover photo.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      onChange(
        await communityProfileApi.removeCover(profile.id)
      );

      setEditing(false);
      setFile(undefined);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to remove cover photo.'
      );
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className="lcp-cover lcp-cover-modern">
      <div
        className="lcp-cover-image"
        style={{
          '--cover-x': `${profile.cover_position_x ?? 50}%`,
          '--cover-y': `${profile.cover_position_y ?? 50}%`,
        } as React.CSSProperties}
      >
        <SmartImage
          src={src}
          alt="Community profile cover"
          priority
          className="lcp-cover-smart-image"
          placeholder={src ? <CoverLoading/> : <Fallback/>}
        />
      </div>

      {profile.is_owner && <button
        type="button"
        className="lcp-cover-edit"
        onClick={openEditor}
      >
        <Camera size={17}/>
        <span>{src ? 'Edit cover' : 'Add cover photo'}</span>
      </button>}
    </div>

    {profile.is_owner && <dialog
      ref={dialog}
      className="lcp-cover-dialog"
      aria-labelledby="cover-editor-title"
      onCancel={event => {
        event.preventDefault();
        closeEditor();
      }}
    >
      <div className="lcp-cover-dialog-heading">
        <div>
          <h2 id="cover-editor-title">Edit cover photo</h2>
          <p>Personalize your community profile.</p>
        </div>

        <button
          type="button"
          className="lcp-cover-close"
          aria-label="Close cover editor"
          disabled={busy}
          onClick={closeEditor}
        >
          <X size={21}/>
        </button>
      </div>

      <div
        className="lcp-cover-preview"
        style={{
          '--cover-x': `${x}%`,
          '--cover-y': `${y}%`,
        } as React.CSSProperties}
      >
        <SmartImage
          src={preview || src}
          alt="Cover photo preview"
          priority
          className="lcp-cover-smart-image"
          placeholder={(preview || src) ? <CoverLoading/> : <Fallback/>}
        />
      </div>

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        disabled={busy}
        onChange={event => {
          chooseFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />

      <button
        type="button"
        className="lcp-cover-upload"
        disabled={busy}
        onClick={() => input.current?.click()}
      >
        <ImagePlus size={20}/>
        <span>
          <strong>Choose a cover photo</strong>
          <small>JPG, PNG or WebP · Maximum 5 MB</small>
        </span>
      </button>

      {(preview || src) && <div className="lcp-cover-position">
        <h3><Move size={17}/> Adjust image position</h3>

        <label>
          Horizontal position
          <input
            type="range"
            min="0"
            max="100"
            value={x}
            disabled={busy}
            onChange={event => setX(Number(event.target.value))}
          />
        </label>

        <label>
          Vertical position
          <input
            type="range"
            min="0"
            max="100"
            value={y}
            disabled={busy}
            onChange={event => setY(Number(event.target.value))}
          />
        </label>
      </div>}

      {error && <p role="alert" className="lcp-cover-error">
        {error}
      </p>}

      <div className="lcp-cover-actions">
        {src && <button
          type="button"
          className="lcp-cover-remove"
          disabled={busy}
          onClick={remove}
        >
          <Trash2 size={16}/> Remove
        </button>}

        <div className="lcp-cover-action-right">
          <button
            type="button"
            className="lcp-cover-cancel"
            disabled={busy}
            onClick={closeEditor}
          >
            Cancel
          </button>

          <button
            type="button"
            className="lcp-primary"
            disabled={busy || (!file && !src)}
            onClick={save}
          >
            {busy ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>
    </dialog>}
  </>;
}
