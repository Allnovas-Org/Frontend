import React, { useEffect, useRef, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import {
  requestGoogleNonce,
  authenticateWithGoogle,
  type GoogleAuthResponse,
  type UserRole,
} from "../../services/auth.service";

interface Props {
  intent: "login" | "signup";
  userType?: UserRole;
  onSuccess: (response: GoogleAuthResponse) => void | Promise<void>;
}

export default function GoogleAuthButton({
  intent,
  userType,
  onSuccess,
}: Props) {
  const [nonce, setNonce] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [buttonWidth, setButtonWidth] = useState(320);
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  const submitting = useRef(false);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  const prepare = async () => {
    setError("");
    setLoading(true);

    try {
      const response = await requestGoogleNonce();
      if (active.current) setNonce(response.nonce);
    } catch {
      if (active.current) {
        setError("Unable to start Google authentication. Please try again.");
      }
    } finally {
      if (active.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (import.meta.env.VITE_GOOGLE_CLIENT_ID) {
      void prepare();
    }
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const update = () => {
      setButtonWidth(Math.min(400, Math.floor(element.clientWidth)));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    return (
      <button disabled className="w-full py-4 rounded-xl border text-gray-400">
        Google authentication unavailable
      </button>
    );
  }

  return (
    <div ref={containerRef} className="w-full space-y-2">
      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {busy ? (
        <p className="text-center text-sm text-gray-600">
          Authenticating with Google...
        </p>
      ) : nonce ? (
        <div className="flex justify-center">
          <GoogleLogin
            nonce={nonce}
            theme="outline"
            size="large"
            shape="pill"
            width={String(buttonWidth)}
            logo_alignment="center"
            text="continue_with"
            onSuccess={async ({ credential }) => {
              if (submitting.current) return;

              if (!credential) {
                setError("Google did not return a credential.");
                setNonce("");
                return;
              }

              submitting.current = true;
              setBusy(true);
              setError("");

              try {
                const response = await authenticateWithGoogle({
                  credential,
                  intent,
                  user_type: userType,
                });

                if (active.current) await onSuccess(response);
              } catch (err) {
                const failure = err as { message?: string };
                if (active.current) {
                  setError(failure.message || "Google authentication failed.");
                }
              } finally {
                submitting.current = false;
                if (active.current) {
                  setNonce("");
                  setBusy(false);
                }
              }
            }}
            onError={() => {
              setError("Google authentication was unsuccessful. Please try again.");
              setNonce("");
            }}
          />
        </div>
      ) : (
        <button
          type="button"
          disabled={loading}
          onClick={prepare}
          className="w-full py-4 px-6 rounded-xl border-2 border-gray-300 bg-white font-medium text-gray-700 hover:border-gray-400"
        >
          {loading ? "Preparing Google sign-in..." : "Retry Google authentication"}
        </button>
      )}
    </div>
  );
}
