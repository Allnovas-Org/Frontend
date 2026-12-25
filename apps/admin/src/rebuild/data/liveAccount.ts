import { getAdminSession } from "../../auth/adminAuth";
import { adminApiUrl } from "../../services/adminApiConfig";
export type Account={id:string;first_name:string;last_name:string;email:string;username:string;created_at:string;user_role:string};
export type ApiMessage={id:string;sender_id:string;body:string;created_at:string;attachments:{id:string;original_name:string}[]};
export type ApiConversation={id:string;other_user:{id:string;first_name:string;last_name:string;username:string};job_title:string;is_pinned:boolean;is_archived:boolean;unread_count:number;latest_message:ApiMessage|null};
export type Page<T>={results:T[];next:string|null};
export async function request<T=unknown>(path:string,init:RequestInit={}):Promise<T>{
 const token=getAdminSession()?.accessToken;if(!token)throw new Error("Sign in again to access your account.");
 const headers=new Headers(init.headers);headers.set("Authorization",`Bearer ${token}`);headers.set("Accept","application/json");if(typeof init.body==="string")headers.set("Content-Type","application/json");
 const response=await fetch(adminApiUrl(path),{...init,headers,cache:"no-store"});if(!response.ok)throw new Error(`Request failed (${response.status}).`);
 if (response.status === 204) return undefined as T;

 const contentType = response.headers.get("content-type") || "";

 if (!contentType.toLowerCase().includes("application/json")) {
   throw new Error("The server returned an unexpected response. Please refresh and try again.");
 }

 return await response.json() as T;

}
export async function currentUser(signal?:AbortSignal){const user=await request<Account>("/api/v1/auth/me/",{signal});if(user.user_role!=="admin"||!user.id)throw new Error("Administrator account could not be verified.");return user;}

export async function updateAdminProfile(
  fields: {first_name: string; last_name: string}
) {
  const user = await request<Account>(
    "/api/v1/auth/me/",
    {
      method: "PATCH",
      body: JSON.stringify(fields)
    }
  );

  if (user.user_role !== "admin" || !user.id) {
    throw new Error("Administrator account could not be verified.");
  }

  return user;
}

export async function downloadMessageAttachment(
  path: string,
  filename: string
) {
  const token = getAdminSession()?.accessToken;

  if (!token) {
    throw new Error("Sign in again to download attachments.");
  }

  const response = await fetch(adminApiUrl(path), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/octet-stream"
    },
    cache: "no-store",
    redirect: "error"
  });

  if (!response.ok) {
    throw new Error(`Download failed (${response.status}).`);
  }

  const limit = 55 * 1024 * 1024;

  if (Number(response.headers.get("Content-Length")) > limit) {
    throw new Error("Attachment exceeds the download limit.");
  }

  if (!response.body) {
    throw new Error("Attachment content unavailable.");
  }

  const reader = response.body.getReader();
  const chunks: BlobPart[] = [];
  let total = 0;

  try {
    while (true) {
      const result = await reader.read();

      if (result.done) break;

      total += result.value.byteLength;

      if (total > limit) {
        await reader.cancel();
        throw new Error("Attachment exceeds the download limit.");
      }

      chunks.push(new Uint8Array(result.value));
    }
  } finally {
    reader.releaseLock();
  }

  const url = URL.createObjectURL(
    new Blob(chunks, {type: "application/octet-stream"})
  );

  const link = document.createElement("a");

  link.href = url;
  link.download = filename.replace(/[\\/]/g, "_");
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}
