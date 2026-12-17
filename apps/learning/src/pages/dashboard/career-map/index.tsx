import { useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Download,
  FileText,
  Flag,
  Play,
  Share2,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import lessonArtwork from "../../../assets/learningcourse.png";

const curriculum = [
  {
    name: "React Fundamentals",
    lessons: [
      "HTML Fundamentals",
      "Introduction to React",
      "JSX and components",
      "Props and component state",
      "Forms and inputs",
    ],
  },
  { name: "HTML Fundamentals", lessons: ["Semantic HTML", "Forms and inputs"] },
  { name: "Build your first project", lessons: ["Project setup", "Plan your interface"] },
];

export function CareerMapPage() {
  const [activeLesson, setActiveLesson] = useState("Forms & Inputs");
  const [openModule, setOpenModule] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectSubmitted, setProjectSubmitted] = useState(false);

  function submitProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProjectSubmitted(true);
    setShowProjectForm(false);
  }

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="grid items-start gap-5 xl:grid-cols-[270px_minmax(0,1fr)_250px]">
        <aside className="space-y-4">
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <h1 className="border-b border-gray-100 px-4 py-3 text-xs font-bold uppercase tracking-wide text-gray-800">
              Course modules
            </h1>
            <div className="divide-y divide-gray-100">
              {curriculum.map((module, index) => (
                <div key={module.name}>
                  <button
                    type="button"
                    aria-expanded={openModule === index}
                    onClick={() => setOpenModule(openModule === index ? -1 : index)}
                    className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-violet-50/50"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-violet-100 text-[11px] font-semibold text-violet-800">
                        {index + 1}
                      </span>
                      <span className="truncate text-sm font-medium text-gray-800">{module.name}</span>
                    </span>
                    <ChevronDown size={15} className={openModule === index ? "rotate-180 transition" : "transition"} />
                  </button>
                  {openModule === index && (
                    <ul className="space-y-0.5 px-2 pb-2">
                      {module.lessons.map((lesson, lessonIndex) => (
                        <li key={lesson}>
                          <button
                            type="button"
                            onClick={() => setActiveLesson(lesson === "Forms and inputs" ? "Forms & Inputs" : lesson)}
                            className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs ${
                              activeLesson === lesson || (lesson === "Forms and inputs" && activeLesson === "Forms & Inputs")
                                ? "bg-violet-50 font-semibold text-violet-900"
                                : "text-gray-600 hover:bg-gray-50"
                            }`}
                          >
                            {activeLesson === lesson ? (
                              <Play size={13} className="text-[#7800B3]" />
                            ) : (
                              <Circle size={12} className="text-gray-400" />
                            )}
                            <span className="flex-1">{lesson}</span>
                            <span className="text-[10px] text-gray-400">{lessonIndex === 0 ? "12" : "25"} min</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-xl border border-gray-200 bg-white p-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800">
              <FileText size={16} className="text-[#7800B3]" /> Course project
            </h2>
            <p className="mt-1 text-xs text-gray-500">Build a responsive portfolio website</p>
            <button type="button" onClick={() => setShowProjectForm(true)} className="mt-3 text-xs font-semibold text-[#7800B3] hover:underline">
              {projectSubmitted ? "View submission" : "Unlocks after Module 3"}
            </button>
          </section>
          <section className="rounded-xl border border-gray-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-gray-800">Path progress</h2>
            <p className="mt-1 text-xs text-gray-500">Frontend Development Path</p>
            <div className="mt-3 flex justify-between text-xs text-gray-600">
              <span>3/6 courses completed</span><span>50%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
              <div className="h-full w-1/2 rounded-full bg-[#7800B3]" />
            </div>
            <Link to="/dashboard/course" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#7800B3]">
              Explore courses <ChevronRight size={14} />
            </Link>
          </section>
        </aside>

        <main className="min-w-0">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="rounded bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-800">Module 1</span>
                <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-800">Intermediate</span>
              </div>
              <h1 className="text-xl font-bold text-gray-950 sm:text-2xl">{activeLesson}</h1>
              <p className="mt-1 text-xs text-gray-500">Estimated duration: 25 min · Lesson ID: html-form</p>
            </div>
            <button
              type="button"
              aria-pressed={isBookmarked}
              onClick={() => setIsBookmarked((saved) => !saved)}
              className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 hover:text-[#7800B3]"
              aria-label={isBookmarked ? "Remove lesson bookmark" : "Bookmark lesson"}
            >
              <Bookmark size={17} fill={isBookmarked ? "currentColor" : "none"} />
            </button>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gray-950 shadow-lg">
            <img src={lessonArtwork} alt="Course lesson preview" className="aspect-video w-full object-cover opacity-80" />
            <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent px-4 py-3 text-xs font-medium text-white">
              {activeLesson} · 3:12
            </div>
            <button
              type="button"
              onClick={() => setIsPlayingPreview((playing) => !playing)}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white"
              aria-label={isPlayingPreview ? "Pause lesson preview" : "Play lesson preview"}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 shadow-lg transition group-hover:scale-105">
                <Play size={23} fill="currentColor" />
              </span>
              <span className="rounded-full bg-black/55 px-3 py-1 text-xs">
                {isPlayingPreview ? "Preview mode · lesson media connects soon" : "Play lesson preview"}
              </span>
            </button>
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-black/70 px-4 py-3 text-xs text-white">
              <Play size={14} />
              <div className="h-1 flex-1 rounded-full bg-white/40">
                <div className="h-full w-[27%] rounded-full bg-violet-500" />
              </div>
              <span>0:58 / 3:12</span>
              <span className="hidden sm:inline">Allnova Player</span>
            </div>
          </div>

          <section className="mt-5">
            <h2 className="text-xs font-bold uppercase tracking-wide text-gray-800">Topic in this lesson</h2>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {["Standard form & labels", "Advanced mechanisms & markings", "Semantic components & indicators", "Custom design & annotations"].map((topic, index) => (
                <button key={topic} type="button" className={`rounded-lg border p-2 text-left text-xs ${index === 0 ? "border-violet-300 bg-violet-50 text-violet-900" : "border-gray-200 bg-white text-gray-600 hover:border-violet-200"}`}>
                  <span className="block font-semibold">Casting #{index + 1}</span>
                  <span className="mt-1 block text-[10px] leading-4">{topic}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="mt-5 rounded-xl border border-gray-200 bg-white p-4">
            <h2 className="text-xs font-bold uppercase tracking-wide text-gray-800">About this lesson</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              Learn how to build modern, responsive, and user-friendly interfaces using HTML, CSS,
              JavaScript, and frontend frameworks. In this lesson, create an accessible form with
              validation and clear feedback states.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["HTML", "Forms", "Accessibility"].map((tag) => (
                <span key={tag} className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">{tag}</span>
              ))}
            </div>
          </section>

          <section className="mt-4 rounded-xl border border-violet-200 bg-violet-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-[#7800B3]"><CheckCircle2 size={19} /></span>
                <div>
                  <h2 className="text-sm font-semibold text-[#7800B3]">Quick practice task</h2>
                  <p className="mt-1 text-xs text-violet-800">Build a responsive contact form with name, email, message fields and validation.</p>
                </div>
              </div>
              <button type="button" onClick={() => setShowProjectForm(true)} className="rounded-md bg-[#7800B3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#610895]">
                Submit task
              </button>
            </div>
            {projectSubmitted && <p role="status" className="mt-3 text-xs font-medium text-emerald-700">Your practice submission is saved locally for this session.</p>}
          </section>

          <section className="mt-4 rounded-xl border border-gray-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-gray-800">Lesson resources</h2>
            {["HTML forms cheat sheet", "Form validation examples", "Accessible input checklist"].map((item) => (
              <button key={item} type="button" className="mt-2 flex w-full items-center justify-between border-b border-gray-100 py-2 text-left text-xs text-gray-600 last:border-0 hover:text-[#7800B3]">
                <span className="flex items-center gap-2"><FileText size={14} />{item}</span><Download size={14} />
              </button>
            ))}
          </section>
        </main>

        <aside className="space-y-4">
          <section className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 font-bold text-amber-900">DO</span>
              <div><h2 className="text-sm font-semibold text-gray-900">David Okoro</h2><p className="text-xs text-gray-500">Frontend Developer</p></div>
            </div>
            <p className="mt-3 text-xs leading-5 text-gray-500">“Need guidance? I’m available to help you with your project and career questions.”</p>
            <Link to="/dashboard/message" className="mt-3 inline-flex items-center justify-center rounded-md bg-[#7800B3] px-3 py-2 text-xs font-semibold text-white hover:bg-[#610895]">
              Message tutor
            </Link>
          </section>
          <ActionCard icon={<Share2 size={17} />} title="Share your project with the community" text="Get feedback and inspiration from other learners." action="Share project" onClick={() => setShowProjectForm(true)} />
          <ActionCard icon={<Flag size={17} />} title="Participate in design challenges" text="Test your creativity and solve real-world problems." action="Join challenge" onClick={() => setProjectSubmitted(true)} />
          <Link to="/dashboard/course" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#7800B3]">
            <ArrowLeft size={15} /> Back to courses
          </Link>
        </aside>
      </div>

      {showProjectForm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/45 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="project-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <button type="button" onClick={() => setShowProjectForm(false)} className="mb-3 flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-900"><ArrowLeft size={14} /> Back to lesson</button>
                <h2 id="project-title" className="text-xl font-bold text-gray-950">Submit course project</h2>
                <p className="mt-1 text-sm text-gray-500">Complete your project details for mentor review.</p>
              </div>
              <button type="button" onClick={() => setShowProjectForm(false)} aria-label="Close project form" className="rounded-md p-1 text-gray-500 hover:bg-gray-100">×</button>
            </div>
            <form onSubmit={submitProject} className="mt-5 space-y-4">
              <div className="rounded-lg border border-violet-200 bg-violet-50 p-3 text-sm text-violet-900">
                <strong>Project brief</strong>
                <p className="mt-1 text-xs leading-5">Build a responsive portfolio website using HTML, CSS and JavaScript. Include a homepage, about section, project showcase, and contact form.</p>
              </div>
              <label className="block text-sm font-medium text-gray-700">
                Project title *
                <input required name="title" defaultValue="My Portfolio Website" className="mt-1.5 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#7800B3]" />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Project description *
                <textarea required name="description" rows={4} placeholder="Describe what you built, the technologies used, and key features..." className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#7800B3]" />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Live project link *
                <input required type="url" name="liveUrl" placeholder="https://yourproject.com" className="mt-1.5 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#7800B3]" />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                GitHub repository (optional)
                <input type="url" name="repositoryUrl" placeholder="https://github.com/username/project" className="mt-1.5 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#7800B3]" />
              </label>
              <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 text-center hover:border-violet-400">
                <Upload size={20} className="text-gray-500" />
                <span className="mt-2 text-sm font-medium text-gray-700">Upload screenshots</span>
                <span className="text-xs text-gray-500">PNG or JPG · max 5 MB per image</span>
                <input type="file" accept="image/png,image/jpeg" multiple className="sr-only" />
              </label>
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#7800B3] px-4 py-3 text-sm font-semibold text-white hover:bg-[#610895]">
                Submit project for review <ChevronRight size={16} />
              </button>
              <p className="text-center text-xs text-gray-500">Submission is a local preview; mentor review requires backend integration.</p>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function ActionCard({
  icon,
  title,
  text,
  action,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-[#7800B3]">{icon}</span>
      <h2 className="mt-2 text-sm font-semibold text-gray-900">{title}</h2>
      <p className="mt-1 text-xs leading-5 text-gray-500">{text}</p>
      <button type="button" onClick={onClick} className="mt-3 rounded-md bg-[#7800B3] px-3 py-2 text-xs font-semibold text-white hover:bg-[#610895]">{action}</button>
    </section>
  );
}
