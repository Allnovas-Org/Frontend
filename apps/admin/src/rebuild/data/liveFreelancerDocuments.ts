import { getAdminSession } from "../../auth/adminAuth";
import { adminApiUrl } from "../../services/adminApiConfig";

export async function downloadFreelancerDocument(
  userId: string,
  kind: "government-id" | "address"
): Promise<void> {
  const session = getAdminSession();
  const token = getAdminSession()?.accessToken;

  if (!token || session?.user_role !== "admin") {
    throw new Error("Administrator session required");
  }

  const response = await fetch(
    adminApiUrl(
      `/api/v1/admin/freelancers/${encodeURIComponent(userId)}/documents/${kind}/`
    ),
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/pdf,image/jpeg,image/png",
      },
      cache: "no-store",
      redirect: "error",
    }
  );

  if (!response.ok) {
    throw new Error("Document download failed");
  }

  const mime = (
    response.headers.get("content-type") || ""
  ).split(";")[0].trim().toLowerCase();

  const extensions: Record<string, string> = {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/png": "png",
  };

  const extension = extensions[mime];

  if (!extension) {
    throw new Error("Unsupported document type");
  }

  const limit = 10 * 1024 * 1024;
  const declaredSize = Number(
    response.headers.get("content-length") || 0
  );

  if (declaredSize > limit || !response.body) {
    throw new Error("Document exceeds allowed size");
  }

  const reader = response.body.getReader();
  const chunks: ArrayBuffer[] = [];
  let size = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      size += value.byteLength;

      if (size > limit) {
        await reader.cancel();
        throw new Error("Document exceeds allowed size");
      }

      const copy = new Uint8Array(value.byteLength);
      copy.set(value);
      chunks.push(copy.buffer);
    }
  } finally {
    reader.releaseLock();
  }

  if (!size) throw new Error("Empty document");

  const blob = new Blob(chunks, { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  try {
    link.href = url;
    link.download = `freelancer-${kind}.${extension}`;
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
