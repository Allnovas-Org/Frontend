import { getAdminSession } from "../../auth/adminAuth";
import { adminApiUrl } from "../../services/adminApiConfig";
export type Account={id:string;first_name:string;last_name:string;email:string;username:string;created_at:string;user_role:string};
export type ApiMessage={id:string;sender_id:string;body:string;created_at:string;attachments:{id:string;original_name:string}[]};
export type ApiConversation={id:string;other_user:{id:string;first_name:string;last_name:string;username:string};job_title:string;is_pinned:boolean;is_archived:boolean;unread_count:number;latest_message:ApiMessage|null};
export type Page<T>={results:T[];next:string|null};
export async function request<T=unknown>(path:string,init:RequestInit={}):Promise<T>{
 const token=getAdminSession()?.accessToken;if(!token)throw new Error("Sign in again to access your account.");
 const headers=new Headers(init.headers);headers.set("Authorization",`Bearer ${token}`);headers.set("Accept","application/json");if(typeof init.body==="string")headers.set("Content-Type","application/json");
 const response=await fetch(adminApiUrl(path),{...init,headers,cache:"no-store"});if(!response.ok)throw new Error(`Request failed (${response.status}).`);return response.status===204?undefined as T:await response.json() as T;
}
export async function currentUser(signal?:AbortSignal){const user=await request<Account>("/api/v1/auth/me/",{signal});if(user.user_role!=="admin"||!user.id)throw new Error("Administrator account could not be verified.");return user;}
