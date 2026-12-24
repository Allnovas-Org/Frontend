import { Camera } from "lucide-react";
import "../pages/dashboard/profile/student-profile.css";
import "../pages/dashboard/community/community-member.css";
import "../learning-theme.css";
import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck, MapPin, Pencil, BriefcaseBusiness,
  GraduationCap, Star, ShieldCheck, BookOpen,
  LoaderCircle, CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useTutorIdentity } from "./components/useTutorIdentity";
import { useTutorPhoto } from "./components/useTutorPhoto";
import { StudentCover } from "../pages/dashboard/profile/StudentCover";
import {
  tutorPublicProfileApi,
  type TutorPublicProfile,
} from "../shared/api/tutorPublicProfile";

import "./premium-tutor-profile.css";

const subjects: Record<string, string> = {
  "ui-ux-design": "UI/UX Design",
  "graphic-design": "Graphic Design",
  "web-development": "Web Development",
  "mobile-development": "Mobile Development",
  "data-analysis": "Data Analysis",
  "content-strategy": "Content Strategy",
  "digital-marketing": "Digital Marketing",
  "project-management": "Project Management",
};

type Section = "biography" | "location";

export function PremiumTutorProfile() {
  const { application, tutorName, initials } = useTutorIdentity();
  const photo = useTutorPhoto();

  const photoInput = useRef<HTMLInputElement>(null);
  const [photoUploading, setPhotoUploading] = useState(false);


  const [record, setRecord] = useState<TutorPublicProfile>();
  const [editing, setEditing] = useState<Section | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setError("");

    tutorPublicProfileApi.get(controller.signal)
      .then(value => {
        if (!controller.signal.aborted) setRecord(value);
      })
      .catch(cause => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error
            ? cause.message : "Unable to load profile settings.");
        }
      });

    return () => controller.abort();
  }, [retry]);

  async function replacePhoto(file: File) {
    if (!record?.editable || photoUploading) return;

    setError("");
    setNotice("");

    if (
      !["image/jpeg", "image/png"].includes(file.type) ||
      file.size <= 0 ||
      file.size > 5 * 1024 * 1024
    ) {
      setError("Choose a JPG or PNG image no larger than 5 MB.");
      return;
    }

    setPhotoUploading(true);

    try {
      await tutorPublicProfileApi.uploadPhoto(file);

      window.dispatchEvent(
        new Event("allnova:tutor-profile-updated")
      );

      setNotice("Your profile photo has been updated.");
    } catch (cause) {
      setError(cause instanceof Error
        ? cause.message
        : "Unable to upload your profile photo.");
    } finally {
      setPhotoUploading(false);
    }
  }

  function start(section: Section) {
    if (!record?.editable || saving) return;

    setEditing(section);
    setDraft(record[section]);
    setError("");
    setNotice("");
  }

  async function save() {
    if (!editing || saving || !record?.editable) return;

    setSaving(true);
    setError("");

    try {
      const updated = await tutorPublicProfileApi.save({
        [editing]: draft.trim(),
      });

      setRecord(updated);
      setEditing(null);
      setNotice("Your profile has been updated.");

      window.dispatchEvent(
        new Event("allnova:tutor-profile-updated")
      );
    } catch (cause) {
      setError(cause instanceof Error
        ? cause.message : "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }

  const verified = Boolean(
    application?.status === "approved" &&
    application.identity_verified &&
    application.onboarding_completed &&
    (
      application.verification_method === "identity" ||
      (
        application.verification_method === "professional" &&
        application.professional_verified
      )
    )
  );

  const location = record?.location ?? application?.location;
  const biography = record?.biography ?? application?.biography;

  function editButton(section: Section) {
    return record?.editable && (
      <button
        type="button"
        className="ptp-edit"
        disabled={saving}
        onClick={() => start(section)}
      >
        <Pencil size={15} /> Edit
      </button>
    );
  }

  function editor(section: Section) {
    if (editing !== section) return null;

    return (
      <div className="ptp-editor">
        {section === "biography" ? (
          <textarea
            aria-label="Professional biography"
            rows={7}
            maxLength={5000}
            value={draft}
            onChange={event => setDraft(event.target.value)}
          />
        ) : (
          <input
            aria-label="Location"
            maxLength={255}
            value={draft}
            onChange={event => setDraft(event.target.value)}
          />
        )}

        <div className="ptp-editor-actions">
          <button
            type="button"
            disabled={saving}
            className="ptp-edit"
            onClick={() => setEditing(null)}
          >
            Cancel
          </button>

          <button
            type="button"
            className="ptp-primary"
            disabled={saving || (
              section === "location" && !draft.trim()
            )}
            onClick={() => void save()}
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ptp">
      <div className="ptp-page-heading">
        <div>
          <span className="ptp-eyebrow">YOUR PROFESSIONAL PRESENCE</span>
          <h1>Tutor profile</h1>
          <p>Show learners your expertise, experience and teaching identity.</p>
        </div>
        <Link to="/tutor/settings" className="ptp-edit">
          Account settings
        </Link>
      </div>

      {notice && (
        <div role="status" className="ptp-success">
          <CheckCircle2 size={18} /> {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="ptp-error">
          {error}
          {!record && (
            <button type="button"
              onClick={() => setRetry(value => value + 1)}>
              Retry
            </button>
          )}
        </div>
      )}

      {!application ? (
        <div className="ptp-loading">
          <LoaderCircle size={22} className="animate-spin" />
          Loading your tutor profile...
        </div>
      ) : (
        <>
          <section className="ptp-card ptp-hero">
            <StudentCover role="tutor" />

            <div className="ptp-identity">
              <div className="ptp-avatar-wrap">
                <div className="ptp-avatar">
                  {photo ? <img src={photo} alt="" /> : initials}
                </div>

                {record?.editable && (
                  <>
                    <button
                      type="button"
                      className="ptp-avatar-edit"
                      aria-label="Change profile photo"
                      title="Change profile photo"
                      disabled={photoUploading}
                      onClick={() => photoInput.current?.click()}
                    >
                      {photoUploading
                        ? <LoaderCircle size={17} className="animate-spin" />
                        : <Camera size={17} />}
                    </button>

                    <input
                      ref={photoInput}
                      type="file"
                      accept="image/jpeg,image/png"
                      hidden
                      disabled={photoUploading}
                      onChange={event => {
                        const file = event.currentTarget.files?.[0];
                        event.currentTarget.value = "";
                        if (file) void replacePhoto(file);
                      }}
                    />
                  </>
                )}
              </div>

              <div className="ptp-identity-copy">
                <div className="ptp-name">
                  <h2>{tutorName}</h2>
                  {verified && (
                    <BadgeCheck size={23}
                      aria-label="Verified tutor" />
                  )}
                </div>

                <p>{application.professional_title || "Tutor"}</p>

                <div className="ptp-meta">
                  <span><MapPin size={15} /> {location || "Location not set"}</span>
                  <span><GraduationCap size={16} /> Tutor &amp; Mentor</span>
                </div>
              </div>

              <span className="ptp-status">
                <ShieldCheck size={16} />
                {verified ? "Verified tutor" : "Verification pending"}
              </span>
            </div>

            <div className="ptp-overview">
              <div>
                <BriefcaseBusiness size={20} />
                <strong>{application.years_of_experience || "—"}</strong>
                <span>Professional experience</span>
              </div>

              <div>
                <BookOpen size={20} />
                <strong>{application.subject_ids.length}</strong>
                <span>Teaching areas</span>
              </div>

              <div>
                <BookOpen size={20} />
                <strong>{record?.published_courses ?? "—"}</strong>
                <span>Published courses</span>
              </div>

              <div>
                <Star size={20} />
                <Link to="/tutor/reviews">View reviews</Link>
                <span>Student feedback</span>
              </div>
            </div>
          </section>

          <div className="ptp-grid">
            <div className="ptp-column">
              <section className="ptp-card ptp-section">
                <div className="ptp-section-heading">
                  <h3>About me</h3>
                  {editButton("biography")}
                </div>

                {editing === "biography"
                  ? editor("biography")
                  : <p className="ptp-biography">
                      {biography || "Introduce yourself to your learners."}
                    </p>}
              </section>

              <section className="ptp-card ptp-section">
                <div className="ptp-section-heading">
                  <h3>Professional experience</h3>
                </div>

                <div className="ptp-experience">
                  <BriefcaseBusiness size={24} />
                  <div>
                    <strong>{application.professional_title || "Tutor"}</strong>
                    <p>{application.current_organization || "Independent professional"}</p>
                    <span>{application.years_of_experience || "Experience not specified"}</span>
                  </div>
                </div>
              </section>

              <section className="ptp-card ptp-section">
                <div className="ptp-section-heading">
                  <h3>Personal information</h3>
                  {editButton("location")}
                </div>

                <div className="ptp-details">
                  <div><span>First name</span><strong>{application.first_name}</strong></div>
                  <div><span>Last name</span><strong>{application.last_name}</strong></div>
                  <div><span>Location</span><strong>{location || "Not set"}</strong></div>
                </div>

                {editor("location")}
              </section>
            </div>

            <div className="ptp-column">
              <section className="ptp-card ptp-section">
                <div className="ptp-section-heading">
                  <h3>Teaching expertise</h3>
                </div>

                <div className="ptp-tags">
                  {application.subject_ids.map(id => (
                    <span key={id}>{subjects[id] || id}</span>
                  ))}
                </div>

                <p className="ptp-muted">
                  Your registered teaching areas.
                </p>
              </section>

              <section className="ptp-card ptp-section">
                <div className="ptp-section-heading">
                  <h3>Verification</h3>
                  <ShieldCheck size={20} />
                </div>

                <strong>{verified ? "Verified tutor" : "Verification incomplete"}</strong>

                <p className="ptp-muted">
                  Identity and professional credentials are protected
                  separately from your public profile.
                </p>

                <Link className="ptp-edit" to="/tutor/settings">
                  Manage verification
                </Link>
              </section>

              <section className="ptp-card ptp-section">
                <h3>Your teaching activity</h3>

                <div className="ptp-activity-links">
                  <Link to="/tutor/courses"><BookOpen size={17} /> My courses</Link>
                  <Link to="/tutor/students"><GraduationCap size={17} /> My students</Link>
                  <Link to="/tutor/reviews"><Star size={17} /> Student reviews</Link>
                </div>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
