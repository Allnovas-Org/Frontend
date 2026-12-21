import { apiRequest } from "./client";

export interface Certificate {
  id: string;
  kind: "course" | "path";
  title: string;
  recipient_name: string;
  issuer_name: string;
  status: "issued" | "revoked";
  issued_at: string;
  verification_id: string;
  verification_url: string;
  download_available: boolean;
  download_url: string | null;
}

export interface Achievement {
  id: string;
  code: string;
  label: string;
  awarded_at: string;
}

export interface CertificatePage<T> {
  count: number;
  page: number;
  page_size: number;
  results: T[];
}

const base = "/api/v1/learning/student/";

export const certificatesApi = {
  list: (page = 1, signal?: AbortSignal) =>
    apiRequest<CertificatePage<Certificate>>(
      `${base}certificates/?page=${page}`,
      { includeCookies: true, signal }
    ),

  achievements: (signal?: AbortSignal) =>
    apiRequest<CertificatePage<Achievement>>(
      `${base}achievements/`,
      { includeCookies: true, signal }
    ),

  detail: (id: string, signal?: AbortSignal) =>
    apiRequest<Certificate>(
      `${base}certificates/${encodeURIComponent(id)}/`,
      { includeCookies: true, signal }
    ),

  download: async (
    id: string,
    signal?: AbortSignal
  ) => {
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      throw new Error("Invalid certificate ID.");
    }

    const origin = new URL(
      import.meta.env.VITE_API_URL ||
      "https://backend.allnovas.com"
    );

    if (
      origin.protocol !== "https:" &&
      !["localhost", "127.0.0.1"].includes(origin.hostname)
    ) {
      throw new Error("Secure connection required.");
    }

    const response = await fetch(
      new URL(
        `${base}certificates/${id}/download/`,
        origin
      ),
      {
        credentials: "include",
        cache: "no-store",
        redirect: "error",
        signal,
        headers: { Accept: "application/pdf" },
      }
    );

    if (!response.ok) {
      throw new Error(
        response.status === 403
          ? "This certificate is no longer available."
          : "Unable to download certificate."
      );
    }

    if (
      response.headers.get("Content-Type")
        ?.split(";")[0].trim() !== "application/pdf"
    ) {
      throw new Error("Invalid certificate response.");
    }

    const blob = await response.blob();

    if (signal?.aborted) return;

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `allnova-certificate-${id}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(
      () => URL.revokeObjectURL(url),
      30000
    );
  },
};
