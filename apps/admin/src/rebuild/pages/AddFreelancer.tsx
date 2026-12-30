import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { Plus, Upload, X } from "lucide-react";
import { createAdminFreelancerWithResult } from "../../services/adminFreelancersApi";

const fieldClass = "mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-purple-700 focus:ring-1 focus:ring-purple-700";

export default function AddFreelancer() {
  const busy = useRef(false);
  const [saving,setSaving]=useState(false);
  const [created,setCreated]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [rate, setRate] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [experience, setExperience] = useState("");
  const [availability, setAvailability] = useState("");
  const [bio, setBio] = useState("");
  const [skill, setSkill] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [photoError, setPhotoError] = useState("");

  useEffect(() => {
    if (!photo) { setPreview(""); return; }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function addSkill() {
    const value = skill.trim();
    if (value && !skills.some((item) => item.toLowerCase() === value.toLowerCase())) setSkills((current) => [...current, value]);
    setSkill("");
  }
  function handleSkillKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") { event.preventDefault(); addSkill(); }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (photoError || busy.current || created) return;
    if (!window.confirm("Create a real freelancer account and request an onboarding email?")) return;
    busy.current=true;
    setSaving(true); setError("");
    try {
      const result=await createAdminFreelancerWithResult({
        fullName:name.trim(),email:email.trim(),phoneNumber:phone.trim(),
        location:location.trim(),title:title.trim(),yearsOfExperience:experience,
        skills:skill.trim() ? [...new Set([...skills,skill.trim()])] : skills,
        bio:bio.trim(),profilePicture:photo
      });
      setCreated(true);
      setMessage(result.invitationSent===true
        ?"Account created. Onboarding invitation sent."
        :result.invitationSent===false
          ?"Account created, but invitation delivery failed. Use the signup flow to request a new code."
          :"Account creation accepted; invitation delivery could not be confirmed.");
    } catch (failure) {
      setError((failure instanceof Error?failure.message:"Request failed.")+" Check the freelancer directory before retrying if the result is uncertain.");
    } finally { busy.current=false; setSaving(false); }
  }

  return (
    <section className="mx-auto max-w-[830px] text-sm text-[#160b21]">
      <p className="mb-4 text-xs text-gray-500">Live account creation. A verification email may be sent.</p>
      <h1 className="text-xl font-semibold">Add New Freelancer</h1>
      <p className="mt-4 text-gray-500">Fill in the details to create a freelancer account. Hourly rate and availability are not supported yet.</p>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {message && <p role="status" className="mt-4 text-green-700">{message} <Link className="underline" to="/admin/freelancers">View freelancers</Link></p>}
      <form onSubmit={submit} className="mt-8 rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
        <p className="font-medium">Profile Picture</p>
        <div className="mt-3 flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-dashed border-gray-400 text-gray-400">{preview ? <img src={preview} alt="Selected profile preview" className="h-full w-full object-cover" /> : <Upload size={24} />}</div>
          <div><label className="inline-flex cursor-pointer items-center gap-2 rounded bg-purple-700 px-4 py-2 text-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-purple-700"><Plus size={18} /> Upload Photo<input type="file" accept="image/jpeg,image/png,image/gif" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (!["image/jpeg", "image/png", "image/gif"].includes(file.type) || file.size > 5 * 1024 * 1024) { setPhoto(null); setPhotoError("Choose a JPG, PNG, or GIF no larger than 5 MB."); event.target.value = ""; return; } setPhotoError(""); setPhoto(file); }} /></label><p className="mt-1 text-xs text-gray-500">JPG, PNG or GIF. Max size 5MB</p></div>
        </div>
        {photoError && <p role="alert" className="mt-2 text-red-700">{photoError}</p>}
        <h2 className="mb-4 mt-8 text-base font-semibold">Personal Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>Full Name *<input required pattern=".*\S.*" title="Enter a name." value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} placeholder="Full name" /></label>
          <label>Email Address *<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} placeholder="name@example.test" /></label>
          <label>Phone Number<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className={fieldClass} placeholder="Phone number" /></label>
          <label>Location<input value={location} onChange={(event) => setLocation(event.target.value)} className={fieldClass} placeholder="Location" /></label>
        </div>
        <h2 className="mb-4 mt-8 text-base font-semibold">Professional Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>Job Title *<input required pattern=".*\S.*" title="Enter a job title." value={title} onChange={(event) => setTitle(event.target.value)} className={fieldClass} placeholder="Job title" /></label>
          <label>Years of Experience<input type="number" min="0" value={experience} onChange={(event) => setExperience(event.target.value)} className={fieldClass} placeholder="Years of experience" /></label>
          <label>Hourly Rate (USD)<input disabled title="Not supported by current API" type="number" min="0" step="0.01" value={rate} onChange={(event) => setRate(event.target.value)} className={fieldClass} placeholder="Hourly rate" /></label>
          <label>Availability<AllnovaPremiumSelect disabled title="Not supported by current API" className={fieldClass} value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="" disabled>Select availability</option>{["Full Time", "Part Time", "Internship", "Contract", "Freelance"].map((option) => <option key={option}>{option}</option>)}</AllnovaPremiumSelect></label>
        </div>
        <label className="mt-4 block">Skills<span className="mt-2 flex gap-2"><input value={skill} onChange={(event) => setSkill(event.target.value)} onKeyDown={handleSkillKey} className={`${fieldClass} mt-0`} placeholder="Add a skill (press Enter)" /><button type="button" onClick={addSkill} className="rounded bg-gray-100 px-4">Add</button></span></label>
        <div className="mt-2 flex flex-wrap gap-2">{skills.map((item) => <button key={item} type="button" onClick={() => setSkills((current) => current.filter((value) => value !== item))} aria-label={`Remove ${item}`} className="flex items-center gap-1 rounded bg-purple-100 px-2 py-1 text-purple-700">{item}<X size={14} /></button>)}</div>
        <label className="mt-6 block">Bio<textarea rows={4} value={bio} onChange={(event) => setBio(event.target.value)} className={fieldClass} placeholder="Tell us about yourself..." /></label>
        <div className="mt-7 flex justify-end gap-3"><Link to="/admin/freelancers" className="rounded-md border border-gray-300 px-4 py-2">Cancel</Link><button type="submit" disabled={saving||created} className="rounded-md bg-purple-700 px-4 py-2 text-white disabled:opacity-50">{saving?"Creating…":created?"Account created":"Add freelancer"}</button></div>
      </form>
    </section>
  );
}
