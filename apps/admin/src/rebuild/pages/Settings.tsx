import AdministratorManagement from "../components/AdministratorManagement";
import SupportManagement from "../components/SupportManagement";
import CommunityManagement from "../components/CommunityManagement";
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

import {
  Bell, ChevronRight, Globe, Lock,
  Mail, Monitor, Moon, ShieldCheck,
  Smartphone, Sun, User, HelpCircle,
  LogOut, Trash2
} from "lucide-react";

import { PreviewNotice } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";

type Appearance="light"|"dark"|"system";

type Tab=
  "General"|"Notifications"|"Appearance"|"Security"|"Privacy";

const tabs=[
  {name:"General",Icon:User},
  {name:"Notifications",Icon:Bell},
  {name:"Appearance",Icon:Monitor},
  {name:"Security",Icon:Lock},
  {name:"Privacy",Icon:ShieldCheck},
] as const;

const initialNotifications={
  email:true,
  application:true,
  project:true,
  payment:true,
  certificate:false,
  community:false,
  summary:true,
  marketing:false,
};

type PreferenceKey=keyof typeof initialNotifications;

const notificationOptions:{
  key:PreferenceKey;
  title:string;
  description:string;
}[]=[
  {key:"email",title:"Email Notifications",description:"Receive notifications by email."},
  {key:"application",title:"Application Updates",description:"Updates about applications and their review stages."},
  {key:"project",title:"Project Updates",description:"Notifications about project activities."},
  {key:"payment",title:"Payment Notifications",description:"Updates about payments and transactions."},
  {key:"certificate",title:"Certificate Updates",description:"Updates about certificate activities."},
  {key:"community",title:"Community Notifications",description:"Updates from the Allnova community."},
  {key:"summary",title:"Weekly Summary",description:"A weekly summary of platform activity."},
  {key:"marketing",title:"Product Updates",description:"News and announcements from Allnova."},
];

function Panel({
  title,description,children
}:{
  title:string;
  description?:string;
  children:ReactNode;
}){
  return <article className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">

    <h2 className="font-semibold">{title}</h2>

    {description&&
      <p className="mt-2 text-xs leading-5 text-gray-500">{description}</p>
    }

    <div className="mt-5">{children}</div>

  </article>;
}

function Row({
  title,description,children
}:{
  title:string;
  description:string;
  children:ReactNode;
}){
  return <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 py-4 last:border-b-0">

    <div className="min-w-0 flex-1">
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 text-xs leading-5 text-gray-500">{description}</p>
    </div>

    {children}

  </div>;
}

function Toggle({
  checked,label,onChange
}:{
  checked:boolean;
  label:string;
  onChange:(value:boolean)=>void;
}){
  return <button
    type="button"
    role="switch"
    aria-label={label}
    aria-checked={checked}
    disabled
    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 ${
      checked?"bg-[#8700D4]":"bg-gray-300"
    }`}>

    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
      checked?"left-1 translate-x-5":"left-1"
    }`}/>

  </button>;
}

const field=
  "rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm";

const primary=
  "rounded-md bg-[#710DB1] px-4 py-2.5 text-sm font-medium text-white";

export default function Settings(){

  const [tab,setTab]=useState<Tab>("General");

  const [appearance,setAppearance]=useState<Appearance>(
    ()=>{try{const v=localStorage.getItem("allnova-admin-appearance");return v==="dark"||v==="system"?v:"light"}catch{return "light"}}
  );

  const [notifications,setNotifications]=useState(initialNotifications);
  const [language,setLanguage]=useState("English");
  const [timezone,setTimezone]=useState("Africa/Lagos");
  const [dateFormat,setDateFormat]=useState("DD/MM/YYYY");
  const [notice,setNotice]=useState("");
  const [resetOpen,setResetOpen]=useState(false);
  const [helpOpen,setHelpOpen]=useState(false);

  useEffect(()=>{

    const media=window.matchMedia("(prefers-color-scheme: dark)");

    function apply(){
      const resolved=appearance==="system"
        ?media.matches?"dark":"light"
        :appearance;

      document.documentElement.dataset.adminAppearance=resolved;
      document.documentElement.style.colorScheme=resolved;
    }

    apply();
    try{localStorage.setItem("allnova-admin-appearance",appearance)}catch{}

    if(appearance==="system")
      media.addEventListener("change",apply);

    return ()=>media.removeEventListener("change",apply);

  },[appearance]);

  function save(){
    setNotice("Appearance applies to this browser only. No account changes were sent.");
  }

  function reset(){
    setNotifications({...initialNotifications});
    setLanguage("English");
    setTimezone("Africa/Lagos");
    setDateFormat("DD/MM/YYYY");
    setAppearance("light");
    setResetOpen(false);
    setNotice("Browser appearance restored to default.");
  }

  function unavailable(label:string){
    return <button type="button" disabled
      title="Awaiting secure backend integration"
      className="rounded-md border border-gray-200 px-3 py-2 text-xs text-gray-400">
      {label}
    </button>;
  }

  return <section className="space-y-6 text-sm text-[#160b21]">

    <p className="text-xs text-gray-500">Appearance is a browser-only preference. Account and notification settings are not connected.</p>

    <div className="flex flex-wrap items-center justify-between gap-3">

      <div>
        <h1 className="text-xl font-semibold">Settings</h1>
        <p className="mt-2 text-gray-500">
          Manage your account preferences and dashboard experience.
        </p>
      </div>

      <button type="button"
        onClick={()=>setResetOpen(true)}
        className="rounded-md border border-gray-300 bg-white px-4 py-2 text-xs">
        Reset Preferences
      </button>

    </div>

    {notice&&<p role="status"
      className="rounded-lg border border-purple-200 bg-purple-50 p-3 text-xs text-purple-700">
      {notice}
    </p>}

    <div className="flex overflow-x-auto rounded-lg border border-gray-200 bg-white">

      {tabs.map(({name,Icon})=>
        <button key={name} type="button"
          aria-pressed={tab===name}
          onClick={()=>{setTab(name);setNotice("")}}
          className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-xs sm:text-sm ${
            tab===name
              ?"border-purple-700 font-medium text-purple-700"
              :"border-transparent text-gray-500 hover:bg-gray-50"
          }`}>

          <Icon size={16}/>{name}

        </button>
      )}

    </div>

    {tab==="General"&&<>

      <Panel title="Account Preferences"
        description="Manage your personal information and general preferences.">

        <Row title="Personal Information"
          description="View and edit your administrator profile.">

          <Link to="/admin/profile"
            className="flex items-center gap-2 text-xs text-purple-700">
            View Profile<ChevronRight size={16}/>
          </Link>

        </Row>

        <Row title="Language"
          description="Choose your preferred language.">

          <select disabled aria-label="Language"
            value={language}
            onChange={e=>setLanguage(e.target.value)}
            className={field}>

            {["English","French","Spanish"].map(value=>
              <option key={value}>{value}</option>
            )}

          </select>

        </Row>

        <Row title="Time Zone"
          description="Select your preferred time zone.">

          <select disabled aria-label="Time zone"
            value={timezone}
            onChange={e=>setTimezone(e.target.value)}
            className={field}>

            {["Africa/Lagos","Europe/London","America/New_York","UTC"].map(value=>
              <option key={value}>{value}</option>
            )}

          </select>

        </Row>

        <Row title="Date Format"
          description="Select your preferred date format.">

          <select disabled aria-label="Date format"
            value={dateFormat}
            onChange={e=>setDateFormat(e.target.value)}
            className={field}>

            {["DD/MM/YYYY","MM/DD/YYYY","YYYY-MM-DD"].map(value=>
              <option key={value}>{value}</option>
            )}

          </select>

        </Row>

        <p className="mt-4 text-xs text-gray-500">
          Language, time zone and date format are unavailable until backend support is added.
        </p>

      </Panel>

      <CommunityManagement />
      <SupportManagement />

      <Panel title="Help & Support">

        <Row title="Contact Support"
          description="Get help with your administrator account.">

          <button type="button"
            onClick={()=>setHelpOpen(true)}
            className="flex items-center gap-2 text-xs text-purple-700">
            <HelpCircle size={16}/>Get Help
          </button>

        </Row>

      </Panel>

    </>}

    {tab==="Notifications"&&<>

      <Panel title="Notification Preferences"
        description="Choose which updates you would like to receive.">

        {notificationOptions.map(item=>
          <Row key={item.key}
            title={item.title}
            description={item.description}>

            <Toggle
              label={item.title}
              checked={false}
              onChange={value=>setNotifications(current=>({
                ...current,[item.key]:value
              }))}/>

          </Row>
        )}

      </Panel>

      <p className="text-xs text-gray-500">
        Notification preferences are unavailable; switch positions do not represent saved settings.
      </p>

    </>}

    {tab==="Appearance"&&<>

      <Panel title="Appearance"
        description="Customize the visual appearance of your dashboard.">

        <h3 className="mb-4 text-xs font-medium text-gray-500">Theme</h3>

        <div className="grid gap-4 sm:grid-cols-3">

          {([
            {name:"light",label:"Light",Icon:Sun},
            {name:"dark",label:"Dark",Icon:Moon},
            {name:"system",label:"System",Icon:Monitor},
          ] as const).map(({name,label,Icon})=>

            <button key={name}
              type="button"
              aria-pressed={appearance===name}
              onClick={()=>setAppearance(name)}
              className={`rounded-xl border-2 p-3 text-left ${
                appearance===name
                  ?"border-purple-600"
                  :"border-gray-200"
              }`}>

              <div className={`flex h-28 overflow-hidden rounded-md border border-gray-200 ${
                name==="dark"?"bg-[#19131f]":"bg-gray-50"
              }`}>

                <div className="w-1/4 bg-[#100018] p-2">
                  {[0,1,2,3].map(item=>
                    <div key={item}
                      className="mb-3 h-1 rounded-full bg-purple-400/50"/>
                  )}
                </div>

                <div className="flex-1 space-y-2 p-3">

                  <div className={`h-2 w-2/3 rounded ${
                    name==="dark"?"bg-gray-500":"bg-gray-300"
                  }`}/>

                  <div className="grid grid-cols-2 gap-2">
                    {[0,1,2,3].map(item=>
                      <div key={item}
                        className={`h-6 rounded border ${
                          name==="dark"
                            ?"border-gray-700 bg-[#292032]"
                            :"border-gray-200 bg-white"
                        }`}/>
                    )}
                  </div>

                </div>

              </div>

              <div className="mt-3 flex items-center gap-2">

                <Icon size={17}/>

                <span className="font-medium">{label}</span>

                {appearance===name&&
                  <span className="ml-auto h-3 w-3 rounded-full border-4 border-purple-700"/>
                }

              </div>

            </button>

          )}

        </div>

        <p className="mt-5 text-xs text-gray-500">
          Theme changes apply to this browser. Full dark-mode
          visual verification remains pending.
        </p>

      </Panel>

    </>}

    {tab==="Security"&&<>
      <AdministratorManagement />

      <Panel title="Password & Authentication"
        description="Manage how your administrator account is protected.">

        <Row title="Change Password"
          description="Update the password used to access your account.">
          {unavailable("Change Password")}
        </Row>

        <Row title="Two-Factor Authentication"
          description="Add another layer of account protection.">
          {unavailable("Manage 2FA")}
        </Row>

      </Panel>

      <Panel title="Active Sessions"
        description="Review devices and account access.">

        <Row title="Manage Devices"
          description="Review devices associated with your administrator account.">
          <Smartphone size={18} className="text-gray-400"/>
          {unavailable("View Sessions")}
        </Row>

        <Row title="Logout From All Devices"
          description="Revoke active sessions across all devices.">
          <LogOut size={18} className="text-gray-400"/>
          {unavailable("Logout All")}
        </Row>

      </Panel>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
        Password and session controls below remain unavailable.
        Existing authentication and logout behavior remain unchanged.
      </div>

    </>}

    {tab==="Privacy"&&<>

      <Panel title="Privacy & Data"
        description="Manage account information and privacy preferences.">

        <Row title="Download Account Data"
          description="Request a copy of information associated with your account.">
          {unavailable("Download Data")}
        </Row>

        <Row title="Privacy Preferences"
          description="Manage account-related privacy preferences.">
          {unavailable("Manage Privacy")}
        </Row>

      </Panel>

      <article className="rounded-xl border border-red-200 bg-white p-6">

        <div className="flex items-center gap-2 text-red-600">
          <Trash2 size={18}/>
          <h2 className="font-semibold">Account Deletion</h2>
        </div>

        <p className="mt-3 text-xs leading-5 text-gray-500">
          Account deletion is unavailable in the frontend preview.
          No administrator account or stored information can be deleted here.
        </p>

        <button type="button" disabled
          className="mt-4 rounded border border-red-200 px-4 py-2 text-xs text-red-300">
          Delete Account
        </button>

      </article>

    </>}

    {["General","Notifications","Appearance"].includes(tab)&&

      <div className="flex justify-end gap-3">

        <button type="button"
          onClick={()=>setResetOpen(true)}
          className="rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm">
          Reset
        </button>

        <button type="button" onClick={save} className={primary}>
          Save Changes
        </button>

      </div>

    }

    {resetOpen&&<PreviewDialog title="Reset Preferences"
      onClose={()=>setResetOpen(false)}>

      <p className="text-sm leading-6 text-gray-600">
        Restore the default frontend preview preferences?
        Your real account will not be affected.
      </p>

      <div className="mt-6 flex justify-end gap-3">

        <button type="button"
          onClick={()=>setResetOpen(false)}
          className="rounded-md border border-gray-300 px-4 py-2">
          Cancel
        </button>

        <button type="button" onClick={reset} className={primary}>
          Reset Preferences
        </button>

      </div>

    </PreviewDialog>}

    {helpOpen&&<PreviewDialog title="Help & Support"
      onClose={()=>setHelpOpen(false)}>

      <HelpCircle size={32} className="mx-auto text-purple-700"/>

      <p className="mt-4 text-center text-sm leading-6 text-gray-600">
        The support interface is currently a frontend preview.
        Live support requests will be connected later.
      </p>

      <button type="button"
        onClick={()=>setHelpOpen(false)}
        className={`${primary} mt-5 w-full`}>
        Close
      </button>

    </PreviewDialog>}

  </section>;
}
