import React, { useRef, useState } from "react";
import { UploadCloud, X, ImagePlus } from "lucide-react";
import { useFormikContext } from "formik";
import type { CatalogueFormValues } from "../CreateCatalogue";

const Gallery = () => {
  const input = useRef<HTMLInputElement>(null);
  const { values, setFieldValue, isSubmitting } =
    useFormikContext<CatalogueFormValues>();
  const [error, setError] = useState("");

  const addFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    setError("");

    if (values.gallery.length + files.length > 10) {
      setError("You can upload a maximum of 10 images.");
      return;
    }

    if (files.some(file =>
      !["image/jpeg", "image/png"].includes(file.type) ||
      file.size > 5 * 1024 * 1024 ||
      file.size === 0
    )) {
      setError("Choose valid JPG or PNG images of up to 5 MB each.");
      return;
    }

    void setFieldValue("gallery", [
      ...values.gallery,
      ...files.map(file => ({
        id: crypto.randomUUID(),
        file,
        preview: URL.createObjectURL(file),
      })),
    ]);
  };

  return (
    <section className="space-y-6">
      <header>
        <h3 className="text-xl font-semibold">Service gallery</h3>
        <p className="mt-2 text-sm text-gray-500">
          Help clients understand your service through relevant images.
          Use work you own or have permission to share.
        </p>
      </header>

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png"
        multiple
        hidden
        onChange={addFiles}
      />

      <button
        type="button"
        disabled={isSubmitting || values.gallery.length >= 10}
        onClick={() => input.current?.click()}
        className="flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-purple-200 p-10 transition hover:bg-purple-50 disabled:opacity-50"
      >
        <UploadCloud size={32} className="text-[#650b83]"/>
        <span className="text-sm font-semibold">Upload service images</span>
        <span className="text-xs text-gray-500">
          JPG or PNG · Up to 5 MB per image
        </span>
        <span className="text-xs text-gray-500">
          {values.gallery.length} of 10 images added
        </span>
      </button>

      {error && (
        <p role="alert" className="text-sm text-red-600">{error}</p>
      )}

      {values.gallery.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl border p-4">
          <ImagePlus size={22} className="shrink-0 text-gray-400"/>
          <p className="text-sm text-gray-500">
            Add at least one relevant image before publishing.
            This could be a work sample, service illustration or
            professional presentation.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {values.gallery.map((image, index) => (
            <article key={image.id}
              className="overflow-hidden rounded-xl border">
              <img
                src={image.preview}
                alt={`Service image ${index + 1}`}
                className="aspect-video w-full object-cover"
              />
              <div className="flex items-center justify-between gap-2 p-3">
                <span className="truncate text-xs text-gray-500">
                  Image {index + 1}
                </span>
                <button
                  type="button"
                  disabled={isSubmitting}
                  aria-label={`Remove image ${index + 1}`}
                  onClick={() => void setFieldValue(
                    "gallery",
                    values.gallery.filter(item => item.id !== image.id)
                  )}
                  className="rounded-lg border p-2 hover:text-red-600"
                >
                  <X size={16}/>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default Gallery;
