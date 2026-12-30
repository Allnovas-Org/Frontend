import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ImageCarousel({ images }: { images: string[] }) {
  const [active, setActive] = useState(0);
  if (!images.length) return null;
  const index = Math.min(active, images.length - 1);

  return <section className="nova-detail-gallery">
    <div className="nova-gallery-main">
      <img src={images[index]} alt={`Service work sample ${index + 1}`}/>
      {images.length > 1 && <>
        <button type="button" className="nova-gallery-prev" aria-label="Previous image"
          onClick={() => setActive((index + images.length - 1) % images.length)}>
          <ChevronLeft size={21}/>
        </button>
        <button type="button" className="nova-gallery-next" aria-label="Next image"
          onClick={() => setActive((index + 1) % images.length)}>
          <ChevronRight size={21}/>
        </button>
        <span className="nova-gallery-count">{index + 1} / {images.length}</span>
      </>}
    </div>
    {images.length > 1 && <div className="nova-gallery-thumbs">
      {images.map((image, i) => <button type="button" key={i}
        aria-label={`View image ${i + 1}`} aria-pressed={i === index}
        onClick={() => setActive(i)}>
        <img src={image} alt=""/>
      </button>)}
    </div>}
  </section>;
}
