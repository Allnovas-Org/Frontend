import { useEffect, useState } from "react";
import { Camera, RefreshCw } from "lucide-react";

import { CommunityCover } from "../community/CommunityCover";
import {
  communityApi,
  communityProfileApi,
  type CommunityMemberProfile,
} from "../../../shared/api/learningCommunity";

export function StudentCover() {
  const [profile, setProfile] =
    useState<CommunityMemberProfile | null>(null);

  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setProfile(null);
    setError("");

    async function load() {
      try {
        const member = await communityApi.me(controller.signal);

        const record = await communityProfileApi.profile(
          member.id,
          controller.signal,
        );

        if (!record.is_owner || record.role !== "student") {
          throw new Error("Unable to verify profile ownership.");
        }

        if (!controller.signal.aborted) {
          setProfile(record);
        }
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load your cover photo."
          );
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [attempt]);

  return (
    <div className="student-profile-cover">
      {profile ? (
        <CommunityCover
          key={profile.id}
          profile={profile}
          onChange={value => setProfile(current =>
            current ? { ...current, ...value } : current
          )}
        />
      ) : (
        <div className="sp-cover-loading">
          <div className="sp-cover-orbit sp-cover-orbit-one" />
          <div className="sp-cover-orbit sp-cover-orbit-two" />

          <div className="sp-cover-loading-copy">
            <span>ALLNOVA LEARNING</span>
            <h2>Build your future.</h2>
            <p>Your skills. Your journey. Your opportunities.</p>
          </div>

          {error ? (
            <div className="sp-cover-retry">
              <p role="alert">{error}</p>
              <button
                type="button"
                onClick={() => setAttempt(value => value + 1)}
              >
                <RefreshCw size={15} /> Retry
              </button>
            </div>
          ) : (
            <span className="sp-cover-loading-label">
              <Camera size={16} /> Loading cover...
            </span>
          )}
        </div>
      )}
    </div>
  );
}
