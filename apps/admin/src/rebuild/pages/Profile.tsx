import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Camera, Mail, Phone, MapPin, User,
  ShieldCheck, Pencil, CalendarDays, Settings
} from "lucide-react";
import { currentUser, updateAdminProfile } from "../data/liveAccount";
import { PreviewNotice } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";

const field =
  "mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-600";

const primary =
  "rounded-md bg-[#710DB1] px-4 py-2.5 text-sm font-medium text-white";

const initialProfile={firstName:"",lastName:"",email:"",phone:"",location:"",title:"",bio:"",username:"",createdAt:"",role:""};

export default function Profile() {

  const [profileSaving, setProfileSaving] = useState(false);

  const [profile,setProfile]=useState(initialProfile);
  const [draft,setDraft]=useState(initialProfile);
  const [editing,setEditing]=useState(false);
  const [photo,setPhoto]=useState<File|null>(null);
  const [photoUrl,setPhotoUrl]=useState("");
  const [notice,setNotice]=useState("");

  useEffect(()=>{
    const controller=new AbortController();
    currentUser(controller.signal).then(u=>setProfile({...initialProfile,firstName:u.first_name,lastName:u.last_name,email:u.email,username:u.username,createdAt:u.created_at,role:u.user_role,title:"Administrator"})).catch(e=>{if(!controller.signal.aborted)setNotice(String(e.message||e))});
    return ()=>controller.abort();
  },[]);
  function openEditor(){}

  const initials=
    `${profile.firstName[0]||""}${profile.lastName[0]||""}`.toUpperCase();

  const information=[
    {label:"Full name",value:`${profile.firstName} ${profile.lastName}`,Icon:User},
    {label:"Email address",value:profile.email,Icon:Mail},
    {label:"Username",value:profile.username||"Unavailable",Icon:Phone},
    {label:"Location",value:"Not returned by account API",Icon:MapPin},
  ];


  async function editAdministratorName() {
    if (profileSaving) return;

    const first = window.prompt("First name:", profile.firstName);
    if (first === null) return;

    const last = window.prompt("Last name:", profile.lastName);
    if (last === null) return;

    if (!first.trim() || !last.trim()) {
      setNotice("First and last names are required.");
      return;
    }

    setProfileSaving(true);
    setNotice("");

    try {
      const user = await updateAdminProfile({
        first_name: first.trim(),
        last_name: last.trim()
      });

      setProfile(previous => ({
        ...previous,
        firstName: user.first_name,
        lastName: user.last_name
      }));

      setNotice("Profile updated successfully.");
    } catch (e) {
      setNotice(
        e instanceof Error
          ? e.message
          : "Unable to update profile."
      );
    } finally {
      setProfileSaving(false);
    }
  }

  return <section className="space-y-6 text-sm text-[#160b21]">

    <p className="text-xs text-gray-500">Live account information. Editing and photo uploads are not available yet.</p>

    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold">My Profile</h1>
        <p className="mt-2 text-gray-500">
          View and manage your administrator profile.
        </p>
      </div>

      <Link to="/admin/settings"
        className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2.5">
        <Settings size={16}/>Settings
      </Link>
    </div>

    {notice&&<div role="status"
      className="rounded-lg border border-purple-200 bg-purple-50 p-3 text-xs text-purple-700">
      {notice}
    </div>}

    <article className="overflow-hidden rounded-xl border border-gray-200 bg-white">

      <div className="h-28 bg-[#100018]"/>

      <div className="px-6 pb-6">

        <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">

          <div className="relative">

            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-purple-100 text-2xl font-semibold text-purple-700">

              {initials}

            </div>



          </div>

          <button type="button" disabled={profileSaving} onClick={() => void editAdministratorName()} title="Edit administrator name"
            className={`${primary} flex items-center gap-2`}>
            <Pencil size={15}/>Edit Profile
          </button>

        </div>

        <h2 className="mt-4 text-xl font-semibold">
          {profile.firstName} {profile.lastName}
        </h2>

        <p className="mt-1 text-gray-500">{profile.title}</p>

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500">

          <span className="flex items-center gap-1.5">
            <MapPin size={14}/>{profile.location||"Not provided"}
          </span>

          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-purple-700"/>
            {profile.role||"Account role unavailable"}
          </span>

        </div>



      </div>

    </article>

    <article className="rounded-xl border border-gray-200 bg-white p-6">

      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Personal Information</h2>
        <button type="button" disabled={profileSaving} onClick={() => void editAdministratorName()} title="Edit administrator name"
          className="text-xs text-purple-700">Edit</button>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">

        {information.map(({label,value,Icon})=>
          <div key={label} className="flex items-start gap-3">

            <span className="rounded-lg bg-purple-50 p-2.5 text-purple-700">
              <Icon size={18}/>
            </span>

            <div className="min-w-0">
              <p className="text-xs text-gray-500">{label}</p>
              <p className="mt-2 break-words font-medium">{value}</p>
            </div>

          </div>
        )}

      </div>

      <div className="mt-6 border-t border-gray-100 pt-5">
        <h3 className="text-xs font-medium text-gray-500">About</h3>
        <p className="mt-2 leading-6">{profile.bio||"No biography provided."}</p>
      </div>

    </article>

    <article className="rounded-xl border border-gray-200 bg-white p-6">

      <h2 className="font-semibold">Account Information</h2>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">

        <div className="flex items-center gap-3">
          <ShieldCheck size={20} className="text-purple-700"/>
          <div>
            <p className="text-xs text-gray-500">Account role</p>
            <p className="mt-1 font-medium">{profile.role||"Unavailable"}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <CalendarDays size={20} className="text-gray-500"/>
          <div>
            <p className="text-xs text-gray-500">Account details</p>
            <p className="mt-1">{profile.createdAt?new Date(profile.createdAt).toLocaleDateString():"Unavailable"}</p>
          </div>
        </div>

      </div>

      <p className="mt-5 text-xs leading-5 text-gray-500">
        Account information is retrieved from your authenticated session.
      </p>

    </article>

  </section>;
}
