import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';
import type { CommunityPost } from '../../../shared/api/learningCommunity';

import './community-gallery.css';

export function postImages(post: CommunityPost) {
  return post.images ?? (post.has_image ? [{ id: 'legacy' }] : []);
}

export function pictureUrl(post: CommunityPost, id: string) {
  const origin = new URL(
    import.meta.env.VITE_API_URL || 'https://backend.allnovas.com'
  ).origin;

  const path = `/api/v1/learning/community/posts/${encodeURIComponent(post.id)}/`;

  return `${origin}${path}${id === 'legacy'
    ? 'image/'
    : `images/${encodeURIComponent(id)}/`
  }?v=${encodeURIComponent(post.updated_at)}`;
}

export function GalleryPicture({
  src,
  alt,
  eager = false,
}: {
  src: string;
  alt: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  return failed
    ? <div className="lc-gallery-unavailable">
        <ImageOff size={24}/>
        <span>Picture unavailable</span>
      </div>
    : <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
      />;
}

export function LocalPicture({ file }: { file: File }) {
  const [url, setUrl] = useState('');

  useEffect(() => {
    const source = URL.createObjectURL(file);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [file]);

  return url
    ? <GalleryPicture src={url} alt={file.name}/>
    : null;
}

export function CommunityGallery({ post }: { post: CommunityPost }) {
  const images = postImages(post);
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opened = active !== null;

  useEffect(() => {
    const element = dialog.current;

    if (opened && element && !element.open) {
      element.showModal();
    }

    return () => {
      if (element?.open) element.close();
    };
  }, [opened]);

  useEffect(() => {
    setActive(null);
  }, [post.id, post.updated_at]);

  function move(direction: number) {
    setActive(current => current === null
      ? null
      : (current + direction + images.length) % images.length
    );
  }

  if (!images.length) return null;

  return <>
    <div className={`lc-gallery-grid gallery-${Math.min(images.length, 4)}`}>
      {images.slice(0, 4).map((image, index) =>
        <button
          type="button"
          key={image.id}
          className="lc-gallery-tile"
          onClick={() => setActive(index)}
          aria-label={`View picture ${index + 1} of ${images.length}`}
        >
          <GalleryPicture
            src={pictureUrl(post, image.id)}
            alt={`${post.title || 'Community post'} — picture ${index + 1}`}
          />

          {index === 3 && images.length > 4 &&
            <span className="lc-gallery-more">
              +{images.length - 4}
            </span>
          }
        </button>
      )}
    </div>

    {active !== null && images[active] && <dialog
      ref={dialog}
      className="lc-gallery-viewer"
      aria-label="Post picture viewer"
      onCancel={event => {
        event.preventDefault();
        setActive(null);
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
      }}
    >
      <header className="lc-gallery-viewer-header">
        <span>{active + 1} / {images.length}</span>
        <button
          type="button"
          aria-label="Close picture viewer"
          onClick={() => setActive(null)}
        ><X size={25}/></button>
      </header>

      <div className="lc-gallery-stage">
        {images.length > 1 && <button
          className="lc-gallery-prev"
          aria-label="Previous picture"
          onClick={() => move(-1)}
        ><ChevronLeft size={30}/></button>}

        <GalleryPicture
          key={images[active].id}
          src={pictureUrl(post, images[active].id)}
          alt={`Picture ${active + 1} of ${images.length}`}
          eager
        />

        {images.length > 1 && <button
          className="lc-gallery-next"
          aria-label="Next picture"
          onClick={() => move(1)}
        ><ChevronRight size={30}/></button>}
      </div>

      {images.length > 1 && <div className="lc-gallery-thumbnails">
        {images.map((image, index) => <button
          key={image.id}
          className={index === active ? 'active' : ''}
          aria-label={`View picture ${index + 1}`}
          aria-pressed={index === active}
          onClick={() => setActive(index)}
        >
          <GalleryPicture
            src={pictureUrl(post, image.id)}
            alt={`Picture ${index + 1}`}
          />
        </button>)}
      </div>}
    </dialog>}
  </>;
}
