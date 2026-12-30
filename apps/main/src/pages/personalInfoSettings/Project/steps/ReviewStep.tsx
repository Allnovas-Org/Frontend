import React, { useEffect, useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import type { ProjectFormValues } from "../ProjectModalSteps";

function ImagePreview({ file, title }: {
  file: File;
  title: string;
}) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  return <img src={url} alt={title}
    className="nova-editor-image"/>;
}

export default function ReviewStep({
  values,
}: {
  values: ProjectFormValues;
}) {
  const samples = values.images.filter(
    image => image.file || (image.existing && !image.removed)
  );

  return (
    <section className="nova-portfolio-editor space-y-5">
      <div>
        <h3>Review your project</h3>
        <p>Make sure your project details accurately represent your work.</p>
      </div>

      <div className="nova-editor-sample space-y-3">
        <h3>{values.title}</h3>
        <p className="whitespace-pre-wrap">{values.description}</p>

        <div>
          <h4>Project period</h4>
          <p>
            {values.startMonth} {values.startYear}
            {" — "}
            {values.endMonth} {values.endYear}
          </p>
        </div>

        {values.link && (
          <div>
            <h4>Project link</h4>
            <p className="break-all">{values.link}</p>
          </div>
        )}

        <h4>Skills demonstrated</h4>
        <div className="nova-editor-tags">
          {values.tags.map(skill => <span key={skill}>{skill}</span>)}
        </div>
      </div>

      <h4>Work samples</h4>

      {samples.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {samples.map((image, index) => (
            <div key={index} className="nova-editor-sample">
              {image.file ? (
                <ImagePreview file={image.file} title={image.title}/>
              ) : (
                <div className="nova-editor-upload">
                  <ImageIcon size={25}/>
                  Previously saved image
                </div>
              )}
              <p>{image.title}</p>
            </div>
          ))}
        </div>
      ) : <p>No images attached. Your project can still be saved.</p>}
    </section>
  );
}
