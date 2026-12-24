import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Camera, Mail, Phone, MapPin, User,
  ShieldCheck, Pencil, CalendarDays, Settings
} from "lucide-react";
import { PreviewNotice } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";

const field =
  "mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-600";

const primary =
  "rounded-md bg-[#710DB1] px-4 py-2.5 text-sm font-medium text-white";

const initialProfile = {
  firstName: "Preview",
  lastName: "Administrator",
  email: "admin@example.test",
  phone: "",
  location: "Lagos, Nigeria",
  title: "Administrator",
  bio: "Managing the Allnova platform and supporting its community.",
};

export default function Profile() {
  const [profile,setProfile]=useState(initialProfile);
  const [draft,setDraft]=useState(initialProfile);
  const [editing,setEditing]=useState(false);
  const [photo,setPhoto]=useState<File|null>(null);
  const [photoUrl,setPhotoUrl]=useState("");
  const [notice,setNotice]=useState("");

  useEffect(()=>{
    if(!photo){
      setPhotoUrl("");
      return;
    }
    const url=URL.createObjectURL(photo);
    setPhotoUrl(url);
    return ()=>URL.revokeObjectURL(url);
  },[photo]);

  function openEditor(){
    setDraft({...profile});
    setEditing(true);
  }

  const initials=
    `${profile.firstName[0]||""}${profile.lastName[0]||""}`.toUpperCase();

  const information=[
    {label:"Full name",value:`${profile.firstName} ${profile.lastName}`,Icon:User},
    {label:"Email address",value:profile.email,Icon:Mail},
    {label:"Phone number",value:profile.phone||"Not provided",Icon:Phone},
    {label:"Location",value:profile.location||"Not provided",Icon:MapPin},
  ];

  return <section className="space-y-6 text-sm text-[#160b21]">

    <PreviewNotice/>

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

              {photoUrl?
                <img src={photoUrl} alt="Local profile preview"
                  className="h-full w-full object-cover"/>
                :initials}

            </div>

            <label className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-purple-700 text-white focus-within:outline-2 focus-within:outline-purple-700">

              <Camera size={15}/>

              <input type="file"
                accept="image/png,image/jpeg,image/webp"
                aria-label="Select preview profile photo"
                className="sr-only"
                onChange={event=>{
                  const file=event.target.files?.[0];
                  if(!file)return;

                  if(!["image/png","image/jpeg","image/webp"].includes(file.type)
                    ||file.size>5*1024*1024){
                    setNotice("Choose a PNG, JPEG or WebP image under 5 MB.");
                  }else{
                    setPhoto(file);
                    setNotice("Profile photo updated locally. Nothing was uploaded.");
                  }

                  event.target.value="";
                }}/>

            </label>

          </div>

          <button type="button" onClick={openEditor}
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
            Administrator preview
          </span>

        </div>

        {photo&&<button type="button"
          onClick={()=>setPhoto(null)}
          className="mt-3 text-xs text-purple-700">
          Remove preview photo
        </button>}

      </div>

    </article>

    <article className="rounded-xl border border-gray-200 bg-white p-6">

      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Personal Information</h2>
        <button type="button" onClick={openEditor}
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
            <p className="mt-1 font-medium">Administrator</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <CalendarDays size={20} className="text-gray-500"/>
          <div>
            <p className="text-xs text-gray-500">Account details</p>
            <p className="mt-1">Awaiting backend integration</p>
          </div>
        </div>

      </div>

      <p className="mt-5 text-xs leading-5 text-gray-500">
        This preview does not modify your real administrator account.
      </p>

    </article>

    {editing&&<PreviewDialog title="Edit Profile"
      onClose={()=>setEditing(false)}>

      <form className="max-h-[70vh] space-y-4 overflow-y-auto"
        onSubmit={event=>{
          event.preventDefault();
          if(!draft.firstName.trim()||!draft.lastName.trim())return;
          setProfile({...draft});
          setEditing(false);
          setNotice("Profile changes saved for this preview only.");
        }}>

        {([
          ["firstName","First name"],
          ["lastName","Last name"],
          ["email","Email address"],
          ["phone","Phone number"],
          ["location","Location"],
          ["title","Professional title"]
        ] as const).map(([key,label])=>
          <label key={key} className="block text-xs font-medium">

            {label}

            <input
              required={["firstName","lastName","email"].includes(key)}
              type={key==="email"?"email":key==="phone"?"tel":"text"}
              maxLength={150}
              value={draft[key]}
              onChange={event=>setDraft(current=>({
                ...current,[key]:event.target.value
              }))}
              className={field}/>

          </label>
        )}

        <label className="block text-xs font-medium">
          Bio
          <textarea rows={4} maxLength={1000}
            value={draft.bio}
            onChange={event=>setDraft(current=>({
              ...current,bio:event.target.value
            }))}
            className={field}/>
        </label>

        <div className="flex justify-end gap-3">

          <button type="button"
            onClick={()=>setEditing(false)}
            className="rounded-md border border-gray-300 px-4 py-2">
            Cancel
          </button>

          <button type="submit" className={primary}>
            Save Changes
          </button>

        </div>

      </form>

    </PreviewDialog>}

  </section>;
}
