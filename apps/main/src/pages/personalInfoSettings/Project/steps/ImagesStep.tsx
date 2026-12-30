import React, { useEffect, useState } from "react";
import { Field } from "formik";
import { CloudUpload, Image as ImageIcon, X } from "lucide-react";

interface ImagesStepProps {
  values: {
    images: Array<{
      title: string;
      file?: File | null;
      existing?: boolean;
    }>;
  };
  errors: {
    images?: Array<{ title?: string; file?: string }>;
  };
  uploading: boolean[];
  uploadProgress: number[];
  handleFileUpload: (
    file: File,
    idx: number,
    setFieldValue: (field: string, value: unknown) => void
  ) => void;
  handleCancelUpload: (
    idx: number,
    setFieldValue: (field: string, value: unknown) => void
  ) => void;
  setFieldValue: (field: string, value: unknown) => void;
}

function Preview({ file }: { file: File }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  return <img src={url} alt="Selected work sample"
    className="nova-editor-image"/>;
}

export default function ImagesStep({
  values, errors, handleFileUpload,
  handleCancelUpload, setFieldValue,
}: ImagesStepProps) {
  const [messages, setMessages] = useState<Record<number, string>>({});

  return (
    <section className="nova-portfolio-editor space-y-4">
      <div>
        <h3>Show examples of your work</h3>
        <p>
          Add up to two images, screenshots or visual examples.
          Images are optional. You can also include a project link.
        </p>
      </div>

      {[0, 1].map(index => {
        const image = values.images[index];

        return (
          <div className="nova-editor-sample" key={index}>
            <h4>{index === 0 ? "Primary work sample" : "Additional work sample"}</h4>

            {image.file ? (
              <Preview file={image.file}/>
            ) : image.existing ? (
              <div className="nova-editor-upload">
                <ImageIcon size={26}/>
                <span>Previously saved image</span>
              </div>
            ) : (
              <label className="nova-editor-upload">
                <CloudUpload size={28}/>
                <strong>Choose an image</strong>
                <span>JPG or PNG · Up to 5 MB</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  aria-label={`Upload work sample ${index + 1}`}
                  onChange={event => {
                    const file = event.target.files?.[0];
                    if (!file) return;

                    let message = "";

                    if (!["image/jpeg", "image/png"].includes(file.type)) {
                      message = "Choose a JPG or PNG image.";
                    } else if (file.size > 5 * 1024 * 1024) {
                      message = "The image must not exceed 5 MB.";
                    } else if (!file.size) {
                      message = "The selected file is empty.";
                    }

                    setMessages(previous => ({
                      ...previous, [index]: message,
                    }));

                    if (!message) {
                      handleFileUpload(file, index, setFieldValue);
                    }

                    event.target.value = "";
                  }}
                />
              </label>
            )}

            {(image.file || image.existing) && (
              <>
                <label className="block text-sm">
                  Image caption
                  <Field
                    name={`images[${index}].title`}
                    placeholder="Describe what this image shows"
                    className="nova-editor-field"
                  />
                </label>

                <button type="button"
                  className="nova-editor-remove"
                  onClick={() => {
                    handleCancelUpload(index, setFieldValue);
                    setFieldValue(`images[${index}].title`, "");
                  }}>
                  <X size={15}/> Remove image
                </button>
              </>
            )}

            {(messages[index] || errors.images?.[index]?.title) && (
              <p role="alert" className="text-red-600">
                {messages[index] || errors.images?.[index]?.title}
              </p>
            )}
          </div>
        );
      })}

      <p>
        Only share work you own or have permission to showcase.
        Avoid confidential client information.
      </p>
    </section>
  );
}
