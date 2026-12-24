import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  Archive,
  BookOpen,
  Check,
  Eye,
  GraduationCap,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { Avatar, PreviewNotice } from "../components/PeoplePreview";
import PreviewPagination from "../components/PreviewPagination";
import { PreviewDialog } from "../components/PreviewDialog";
import {
  courseCategories as initialCategories,
  initialCourseReviews,
  initialCourses,
  initialTutors,
  type Course,
  type CourseReview,
  type CourseStatus,
  type ReviewStatus,
  type Tutor,
  type TutorStatus,
} from "../mocks/courses";

type Tab = "courses" | "tutors" | "categories" | "reviews";
type Confirmation = {
  title: string;
  description: string;
  actionLabel: string;
  danger?: boolean;
  confirm: () => void;
};

const fieldClass = "mt-1.5 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-purple-600 focus:ring-2 focus:ring-purple-100";

function Badge({ value }: { value: CourseStatus | TutorStatus | ReviewStatus }) {
  const classes: Record<typeof value, string> = {
    Draft: "bg-gray-100 text-gray-600",
    "Pending Review": "bg-amber-50 text-amber-700",
    Published: "bg-green-50 text-green-700",
    Rejected: "bg-rose-50 text-rose-700",
    Archived: "bg-gray-100 text-gray-500",
    Verified: "bg-green-50 text-green-700",
    Pending: "bg-amber-50 text-amber-700",
    Approved: "bg-green-50 text-green-700",
  };
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${classes[value]}`}>{value}</span>;
}

function PreviewDrawer({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="preview-drawer-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-y-0 right-0 m-0 ml-auto h-full max-h-none w-full max-w-xl overflow-y-auto rounded-none border-l border-gray-200 bg-white p-0 text-gray-900 shadow-2xl backdrop:bg-black/35"
    >
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
          <h2 id="preview-drawer-title" className="font-semibold">{title}</h2>
          <button type="button" aria-label="Close details" onClick={onClose} className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"><X size={18} /></button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </dialog>
  );
}

function CourseForm({
  course,
  tutors,
  categories,
  onClose,
  onSave,
}: {
  course: Course | null;
  tutors: Tutor[];
  categories: string[];
  onClose: () => void;
  onSave: (course: Course) => void;
}) {
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const tutorId = String(form.get("tutorId") ?? "");
    const category = String(form.get("category") ?? "");
    const price = Number(form.get("price"));
    const enrollments = Number(form.get("enrollments"));
    const description = String(form.get("description") ?? "").trim();
    const duration = String(form.get("duration") ?? "").trim();
    if (!name || !description || !duration || !tutors.some((tutor) => tutor.id === tutorId) || !categories.includes(category) || !Number.isFinite(price) || price < 0 || !Number.isInteger(enrollments) || enrollments < 0) {
      setError("Complete each required field with a valid value.");
      return;
    }
    onSave({
      id: course?.id ?? `course-preview-${Date.now()}`,
      name,
      tutorId,
      category,
      enrollments,
      price,
      status: course?.status ?? "Draft",
      updated: new Date().toISOString().slice(0, 10),
      description,
      duration,
    });
  }

  return (
    <PreviewDialog title={course ? "Edit Course" : "Add Course"} onClose={onClose}>
      <p className="mb-4 text-xs text-gray-500">Preview form only. This course is not saved to a server.</p>
      <form onSubmit={submit} className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
        <label className="block text-sm">Course name *
          <input name="name" required pattern=".*\S.*" defaultValue={course?.name} className={fieldClass} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">Tutor *
            <select name="tutorId" required defaultValue={course?.tutorId ?? ""} className={fieldClass}>
              <option value="" disabled>Select tutor</option>
              {tutors.filter((tutor) => tutor.status === "Verified" || tutor.id === course?.tutorId).map((tutor) => <option key={tutor.id} value={tutor.id}>{tutor.name}</option>)}
            </select>
          </label>
          <label className="block text-sm">Category *
            <select name="category" required defaultValue={course?.category ?? ""} className={fieldClass}>
              <option value="" disabled>Select category</option>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="block text-sm">Enrollment count *
            <input name="enrollments" type="number" min="0" step="1" required defaultValue={course?.enrollments ?? 0} className={fieldClass} />
          </label>
          <label className="block text-sm">Price (USD) *
            <input name="price" type="number" min="0" step="0.01" required defaultValue={course?.price ?? 0} className={fieldClass} />
          </label>
          <label className="block text-sm">Duration *
            <input name="duration" required pattern=".*\S.*" defaultValue={course?.duration} placeholder="e.g. 6 weeks" className={fieldClass} />
          </label>
        </div>
        <label className="block text-sm">Course description *
          <textarea name="description" rows={4} required minLength={10} defaultValue={course?.description} className={fieldClass} />
        </label>
        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
          <button type="button" onClick={onClose} className="rounded-md border border-gray-300 px-4 py-2 text-sm">Cancel</button>
          <button type="submit" className="rounded-md bg-[#710DB1] px-4 py-2 text-sm font-medium text-white hover:bg-[#5e0998]">{course ? "Save Changes" : "Add to Preview"}</button>
        </div>
      </form>
    </PreviewDialog>
  );
}

export default function CoursesManagement() {
  const [courses, setCourses] = useState(initialCourses);
  const [tutors, setTutors] = useState(initialTutors);
  const [categories, setCategories] = useState(initialCategories);
  const [reviews, setReviews] = useState(initialCourseReviews);
  const [tab, setTab] = useState<Tab>("courses");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [sort, setSort] = useState("Recently updated");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [selectedReview, setSelectedReview] = useState<CourseReview | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null | undefined>(undefined);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 300);
    return () => window.clearTimeout(timer);
  }, []);

  const tutorNames = useMemo(() => new Map(tutors.map((tutor) => [tutor.id, tutor.name])), [tutors]);
  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return courses.filter((course) => {
      const tutorName = tutorNames.get(course.tutorId) ?? "";
      return (statusFilter === "All statuses" || course.status === statusFilter)
        && (categoryFilter === "All categories" || course.category === categoryFilter)
        && `${course.name} ${course.category} ${tutorName}`.toLowerCase().includes(query);
    }).sort((a, b) => {
      if (sort === "Course name") return a.name.localeCompare(b.name);
      if (sort === "Enrollments: high to low") return b.enrollments - a.enrollments;
      if (sort === "Price: low to high") return a.price - b.price;
      return b.updated.localeCompare(a.updated);
    });
  }, [categoryFilter, courses, search, sort, statusFilter, tutorNames]);
  const filteredTutors = tutors.filter((tutor) => `${tutor.name} ${tutor.email} ${tutor.specialty}`.toLowerCase().includes(search.trim().toLowerCase()));
  const filteredReviews = reviews.filter((review) => `${review.learner} ${courses.find((course) => course.id === review.courseId)?.name ?? ""} ${review.comment}`.toLowerCase().includes(search.trim().toLowerCase()));
  const pageSize = 5;
  const total = tab === "courses" ? filteredCourses.length : tab === "tutors" ? filteredTutors.length : tab === "reviews" ? filteredReviews.length : categories.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const visibleCourses = filteredCourses.slice(start, start + pageSize);
  const visibleTutors = filteredTutors.slice(start, start + pageSize);
  const visibleReviews = filteredReviews.slice(start, start + pageSize);

  function updateCourses(next: Course[]) {
    setCourses(next);
    setTutors((current) => current.map((tutor) => ({
      ...tutor,
      courses: next.filter((course) => course.tutorId === tutor.id).length,
      students: next.filter((course) => course.tutorId === tutor.id).reduce((total, course) => total + course.enrollments, 0),
    })));
  }

  function saveCourse(course: Course) {
    const next = courses.some((item) => item.id === course.id)
      ? courses.map((item) => item.id === course.id ? course : item)
      : [course, ...courses];
    updateCourses(next);
    setEditingCourse(undefined);
    setSelectedCourse(null);
    setNotice(`"${course.name}" saved to this preview only.`);
  }

  function requestCourseStatus(course: Course, status: CourseStatus, title: string, actionLabel: string, danger = false) {
    setConfirmation({
      title,
      description: `This preview will change "${course.name}" from ${course.status} to ${status}. No backend action will be performed.`,
      actionLabel,
      danger,
      confirm: () => {
        const updated = { ...course, status, updated: new Date().toISOString().slice(0, 10) };
        updateCourses(courses.map((item) => item.id === course.id ? updated : item));
        setSelectedCourse(updated);
        setNotice(`Preview status updated to ${status}.`);
        setConfirmation(null);
      },
    });
  }

  function requestTutorDecision(tutor: Tutor, status: TutorStatus) {
    const action = status === "Verified" ? "Approve" : "Reject";
    setConfirmation({
      title: `${action} tutor`,
      description: `${action} ${tutor.name} in this local preview? This does not verify a real account or send a backend request.`,
      actionLabel: `${action} in preview`,
      danger: status === "Rejected",
      confirm: () => {
        const updated = { ...tutor, status, active: status === "Verified" };
        setTutors((current) => current.map((item) => item.id === tutor.id ? updated : item));
        setSelectedTutor(updated);
        setNotice(`${tutor.name} marked ${status.toLowerCase()} in the preview.`);
        setConfirmation(null);
      },
    });
  }

  function moderateReview(review: CourseReview, status: ReviewStatus) {
    const label = status === "Approved" ? "Approve" : "Reject";
    setConfirmation({
      title: `${label} course review`,
      description: `${label} this review for a local moderation preview. The review will not be published to learners.`,
      actionLabel: `${label} in preview`,
      danger: status === "Rejected",
      confirm: () => {
        const updated = { ...review, status };
        setReviews((current) => current.map((item) => item.id === review.id ? updated : item));
        setSelectedReview(updated);
        setNotice(`Review marked ${status.toLowerCase()} in the preview.`);
        setConfirmation(null);
      },
    });
  }

  function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = newCategory.trim();
    if (!value || categories.some((category) => category.toLowerCase() === value.toLowerCase())) return;
    setCategories((current) => [...current, value]);
    setNewCategory("");
    setNotice(`${value} added to preview categories.`);
  }

  const tabs: { value: Tab; label: string }[] = [
    { value: "courses", label: "All Courses" },
    { value: "tutors", label: "Tutors" },
    { value: "categories", label: "Categories" },
    { value: "reviews", label: "Reviews" },
  ];

  return (
    <section className="mx-auto w-full max-w-[1440px] space-y-5 text-sm text-[#160b21]">
      <PreviewNotice />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-purple-700">Learning management</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">Courses Management</h1>
          <p className="mt-1.5 text-sm text-gray-500">Review courses, tutors, categories, and learner feedback.</p>
        </div>
        {tab === "courses" && (
          <button type="button" onClick={() => setEditingCourse(null)} className="inline-flex items-center gap-2 rounded-md bg-[#710DB1] px-4 py-2.5 font-medium text-white transition hover:bg-[#5e0998]">
            <Plus size={17} /> Add Course
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total courses", value: courses.length, icon: BookOpen, tint: "bg-violet-50 text-violet-700" },
          { label: "Published courses", value: courses.filter((course) => course.status === "Published").length, icon: Check, tint: "bg-green-50 text-green-700" },
          { label: "Pending review", value: courses.filter((course) => course.status === "Pending Review").length, icon: Eye, tint: "bg-amber-50 text-amber-700" },
          { label: "Active tutors", value: tutors.filter((tutor) => tutor.active).length, icon: GraduationCap, tint: "bg-pink-50 text-pink-700" },
        ].map(({ label, value, icon: Icon, tint }) => (
          <article key={label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-[0_3px_18px_rgba(27,14,39,0.03)]">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-sm text-gray-500">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tint}`}><Icon size={20} /></span>
            </div>
            <p className="mt-3 text-xs text-gray-400">Fictional preview data</p>
          </article>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-4 pt-2 sm:px-5">
          <div className="flex gap-5 overflow-x-auto" role="tablist" aria-label="Course management sections">
            {tabs.map(({ value, label }) => (
              <button
                type="button"
                role="tab"
                key={value}
                aria-selected={tab === value}
                onClick={() => { setTab(value); setPage(1); setSearch(""); }}
                className={`whitespace-nowrap border-b-2 px-1 py-3 text-sm transition ${tab === value ? "border-purple-700 font-medium text-purple-800" : "border-transparent text-gray-500 hover:text-gray-800"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-b border-gray-100 p-4 sm:px-5">
          <label className="relative min-w-[220px] flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} aria-label={`Search ${tab}`} placeholder={tab === "courses" ? "Search courses, tutors, categories..." : `Search ${tab}...`} className={`${fieldClass} mt-0 pl-9`} />
          </label>
          {tab === "courses" && <>
            <select aria-label="Filter by course status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm">
              {["All statuses", "Draft", "Pending Review", "Published", "Rejected", "Archived"].map((status) => <option key={status}>{status}</option>)}
            </select>
            <select aria-label="Filter by category" value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPage(1); }} className="rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm">
              {["All categories", ...categories].map((category) => <option key={category}>{category}</option>)}
            </select>
            <select aria-label="Sort courses" value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm">
              {["Recently updated", "Course name", "Enrollments: high to low", "Price: low to high"].map((value) => <option key={value}>{value}</option>)}
            </select>
          </>}
          {tab === "tutors" && <span className="inline-flex items-center gap-1 text-xs text-gray-500"><ShieldCheck size={15} /> Verification status shown</span>}
        </div>

        {notice && <div role="status" className="flex items-center justify-between gap-3 border-b border-purple-100 bg-purple-50 px-4 py-2.5 text-xs text-purple-900 sm:px-5">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={15} /></button></div>}

        {loading ? (
          <div role="status" className="space-y-3 p-5"><span className="sr-only">Loading preview records...</span>{[1, 2, 3].map((row) => <div key={row} className="h-14 animate-pulse rounded-md bg-gray-100" />)}</div>
        ) : tab === "courses" ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead className="bg-[#fbf6ff] text-xs text-gray-600"><tr>{["Course", "Tutor", "Category", "Enrollments", "Price", "Status", "Actions"].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
                <tbody>
                  {visibleCourses.map((course) => (
                    <tr key={course.id} className="border-t border-gray-100 hover:bg-purple-50/20">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-700"><BookOpen size={19} /></span>
                          <div className="min-w-0"><button type="button" onClick={() => setSelectedCourse(course)} className="max-w-[260px] truncate text-left font-medium hover:text-purple-700">{course.name}</button><p className="mt-1 text-xs text-gray-400">Updated {course.updated}</p></div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{tutorNames.get(course.tutorId) ?? "Unassigned"}</td>
                      <td className="px-4 py-3 text-gray-600">{course.category}</td>
                      <td className="px-4 py-3">{course.enrollments.toLocaleString()}</td>
                      <td className="px-4 py-3">${course.price.toFixed(2)}</td>
                      <td className="px-4 py-3"><Badge value={course.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button type="button" aria-label={`View ${course.name}`} onClick={() => setSelectedCourse(course)} className="rounded p-2 text-gray-500 hover:bg-purple-50 hover:text-purple-700"><Eye size={16} /></button>
                          <button type="button" aria-label={`Edit ${course.name}`} onClick={() => setEditingCourse(course)} className="rounded p-2 text-gray-500 hover:bg-purple-50 hover:text-purple-700"><Pencil size={16} /></button>
                          <span title="Preview actions only" className="p-2 text-gray-400"><MoreHorizontal size={16} /></span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!visibleCourses.length && <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">{courses.length ? "No courses match your search or filters." : "No courses yet. Add a course to this preview."}</td></tr>}
                </tbody>
              </table>
            </div>
            <PreviewPagination page={currentPage} total={total} size={pageSize} onChange={setPage} />
          </>
        ) : tab === "tutors" ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="bg-[#fbf6ff] text-xs text-gray-600"><tr>{["Tutor", "Specialty", "Courses", "Learners", "Verification", "Actions"].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
                <tbody>
                  {visibleTutors.map((tutor) => (
                    <tr key={tutor.id} className="border-t border-gray-100">
                      <td className="px-4 py-3"><button type="button" onClick={() => setSelectedTutor(tutor)} className="flex items-center gap-2.5 text-left"><Avatar name={tutor.name} /><span><span className="block font-medium">{tutor.name}</span><span className="mt-0.5 block text-xs text-gray-500">{tutor.email}</span></span></button></td>
                      <td className="px-4 py-3 text-gray-600">{tutor.specialty}</td><td className="px-4 py-3">{tutor.courses}</td><td className="px-4 py-3">{tutor.students.toLocaleString()}</td><td className="px-4 py-3"><Badge value={tutor.status} /><p className="mt-1 text-[11px] text-gray-500">{tutor.active ? "Account active" : "Account inactive"}</p></td>
                      <td className="px-4 py-3"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setSelectedTutor(tutor)} className="text-xs font-medium text-purple-700 hover:underline">Profile</button>{tutor.status === "Pending" && <><button type="button" onClick={() => requestTutorDecision(tutor, "Verified")} className="text-xs font-medium text-green-700 hover:underline">Approve</button><button type="button" onClick={() => requestTutorDecision(tutor, "Rejected")} className="text-xs font-medium text-rose-700 hover:underline">Reject</button></>}</div></td>
                    </tr>
                  ))}
                  {!visibleTutors.length && <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-500">No tutors match your search.</td></tr>}
                </tbody>
              </table>
            </div>
            <PreviewPagination page={currentPage} total={total} size={pageSize} onChange={setPage} />
          </>
        ) : tab === "categories" ? (
          <div className="p-4 sm:p-5">
            <form onSubmit={addCategory} className="flex flex-wrap gap-2">
              <label className="sr-only" htmlFor="new-course-category">New category name</label>
              <input id="new-course-category" value={newCategory} onChange={(event) => setNewCategory(event.target.value)} required pattern=".*\S.*" placeholder="Add a course category" className={`${fieldClass} mt-0 min-w-[220px] flex-1`} />
              <button type="submit" className="inline-flex items-center gap-2 rounded-md bg-[#710DB1] px-4 py-2.5 font-medium text-white"><Plus size={16} /> Add category</button>
            </form>
            <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-200">
              {categories.map((category) => {
                const used = courses.some((course) => course.category === category);
                return <li key={category} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div><p className="font-medium">{category}</p><p className="mt-1 text-xs text-gray-500">{courses.filter((course) => course.category === category).length} preview courses</p></div>
                  <button type="button" disabled={used} onClick={() => setCategories((current) => current.filter((value) => value !== category))} title={used ? "Reassign courses before removing this category" : "Remove category from preview"} className="rounded-md p-2 text-gray-500 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-30"><X size={16} /></button>
                </li>;
              })}
              {!categories.length && <li className="px-4 py-10 text-center text-gray-500">No categories yet. Add one above.</li>}
            </ul>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-[#fbf6ff] text-xs text-gray-600"><tr>{["Learner", "Course", "Rating", "Review", "Date", "Status", "Action"].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
                <tbody>
                  {visibleReviews.map((review) => <tr key={review.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">{review.learner}</td><td className="px-4 py-3">{courses.find((course) => course.id === review.courseId)?.name ?? "Course removed"}</td>
                    <td className="px-4 py-3"><span className="inline-flex items-center gap-1 text-amber-600"><Star size={14} fill="currentColor" />{review.rating}/5</span></td>
                    <td className="max-w-[240px] truncate px-4 py-3 text-gray-600">{review.comment}</td><td className="px-4 py-3 text-gray-500">{review.date}</td><td className="px-4 py-3"><Badge value={review.status} /></td>
                    <td className="px-4 py-3"><button type="button" onClick={() => setSelectedReview(review)} className="text-xs font-medium text-purple-700 hover:underline">Review</button></td>
                  </tr>)}
                  {!visibleReviews.length && <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">No reviews match your search.</td></tr>}
                </tbody>
              </table>
            </div>
            <PreviewPagination page={currentPage} total={total} size={pageSize} onChange={setPage} />
          </>
        )}
      </div>

      {editingCourse !== undefined && <CourseForm course={editingCourse} tutors={tutors} categories={categories} onClose={() => setEditingCourse(undefined)} onSave={saveCourse} />}

      {selectedCourse && (
        <PreviewDrawer title="Course details" onClose={() => setSelectedCourse(null)}>
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700"><BookOpen size={22} /></span>
            <div className="min-w-0"><Badge value={selectedCourse.status} /><h3 className="mt-2 text-lg font-semibold">{selectedCourse.name}</h3><p className="mt-1 text-sm text-gray-500">{selectedCourse.category} · {selectedCourse.duration}</p></div>
          </div>
          <p className="mt-5 text-sm leading-6 text-gray-600">{selectedCourse.description}</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg border border-gray-200 p-4 text-sm">
            <div><dt className="text-xs text-gray-500">Tutor</dt><dd className="mt-1 font-medium">{tutorNames.get(selectedCourse.tutorId) ?? "Unassigned"}</dd></div>
            <div><dt className="text-xs text-gray-500">Enrollments</dt><dd className="mt-1 font-medium">{selectedCourse.enrollments.toLocaleString()}</dd></div>
            <div><dt className="text-xs text-gray-500">Price</dt><dd className="mt-1 font-medium">${selectedCourse.price.toFixed(2)}</dd></div>
            <div><dt className="text-xs text-gray-500">Updated</dt><dd className="mt-1 font-medium">{selectedCourse.updated}</dd></div>
          </dl>
          <p className="mt-5 text-xs text-gray-500">Administrative changes below are simulated preview operations only.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => { setEditingCourse(selectedCourse); setSelectedCourse(null); }} className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm"><Pencil size={15} /> Edit</button>
            {selectedCourse.status === "Draft" && <button type="button" onClick={() => requestCourseStatus(selectedCourse, "Pending Review", "Submit course for review", "Submit in preview")} className="inline-flex items-center gap-2 rounded-md bg-[#710DB1] px-3 py-2 text-sm text-white">Submit for review</button>}
            {selectedCourse.status === "Pending Review" && <>
              <button type="button" onClick={() => requestCourseStatus(selectedCourse, "Published", "Publish course", "Publish in preview")} className="inline-flex items-center gap-2 rounded-md bg-green-700 px-3 py-2 text-sm text-white"><Check size={15} /> Publish</button>
              <button type="button" onClick={() => requestCourseStatus(selectedCourse, "Rejected", "Reject course", "Reject in preview", true)} className="rounded-md border border-rose-200 px-3 py-2 text-sm text-rose-700">Reject</button>
            </>}
            {selectedCourse.status === "Published" && <button type="button" onClick={() => requestCourseStatus(selectedCourse, "Archived", "Archive course", "Archive in preview", true)} className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm"><Archive size={15} /> Archive</button>}
            {(selectedCourse.status === "Rejected" || selectedCourse.status === "Archived") && <button type="button" onClick={() => requestCourseStatus(selectedCourse, "Draft", "Return course to draft", "Return to draft")} className="rounded-md border border-gray-300 px-3 py-2 text-sm">Return to draft</button>}
          </div>
        </PreviewDrawer>
      )}

      {selectedTutor && (
        <PreviewDrawer title="Tutor profile" onClose={() => setSelectedTutor(null)}>
          <div className="flex items-center gap-3"><Avatar name={selectedTutor.name} /><div><h3 className="font-semibold">{selectedTutor.name}</h3><p className="text-xs text-gray-500">{selectedTutor.email}</p></div><div className="ml-auto"><Badge value={selectedTutor.status} /></div></div>
          <div className="mt-6 rounded-lg border border-gray-200 p-4">
            <p className="text-xs text-gray-500">Specialty</p><p className="mt-1 font-medium">{selectedTutor.specialty}</p>
            <p className="mt-4 text-xs text-gray-500">Profile summary</p><p className="mt-1 leading-6 text-gray-600">{selectedTutor.bio}</p>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-gray-100 pt-4"><div><p className="text-xs text-gray-500">Courses</p><p className="mt-1 font-semibold">{selectedTutor.courses}</p></div><div><p className="text-xs text-gray-500">Learners</p><p className="mt-1 font-semibold">{selectedTutor.students.toLocaleString()}</p></div><div><p className="text-xs text-gray-500">Account</p><p className="mt-1 font-semibold">{selectedTutor.active ? "Active" : "Inactive"}</p></div></div>
          </div>
          <p className="mt-5 text-xs text-gray-500">Verification controls only change this fictional preview status.</p>
          {selectedTutor.status === "Pending" && <div className="mt-4 flex gap-2"><button type="button" onClick={() => requestTutorDecision(selectedTutor, "Verified")} className="rounded-md bg-green-700 px-4 py-2 text-sm text-white">Approve tutor</button><button type="button" onClick={() => requestTutorDecision(selectedTutor, "Rejected")} className="rounded-md border border-rose-200 px-4 py-2 text-sm text-rose-700">Reject</button></div>}
        </PreviewDrawer>
      )}

      {selectedReview && (
        <PreviewDrawer title="Review moderation preview" onClose={() => setSelectedReview(null)}>
          <div className="rounded-lg border border-gray-200 p-4">
            <div className="flex items-start justify-between gap-3"><div><p className="font-medium">{selectedReview.learner}</p><p className="mt-1 text-xs text-gray-500">{courses.find((course) => course.id === selectedReview.courseId)?.name}</p></div><Badge value={selectedReview.status} /></div>
            <p className="mt-4 inline-flex items-center gap-1 text-sm text-amber-600"><Star size={15} fill="currentColor" /> {selectedReview.rating} out of 5</p>
            <p className="mt-3 leading-6 text-gray-700">{selectedReview.comment}</p>
            <p className="mt-3 text-xs text-gray-400">{selectedReview.date}</p>
          </div>
          <div className="mt-5 rounded-lg bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Learner-facing preview</p>
            <p className="mt-3 text-sm font-medium">{selectedReview.learner} · {selectedReview.rating}/5</p>
            <p className="mt-1 text-sm text-gray-600">{selectedReview.comment}</p>
            <p className="mt-3 text-xs text-amber-700">This local sample is visible here only; moderation does not publish to the platform.</p>
          </div>
          {selectedReview.status === "Pending" && <div className="mt-5 flex gap-2"><button type="button" onClick={() => moderateReview(selectedReview, "Approved")} className="rounded-md bg-green-700 px-4 py-2 text-sm text-white">Approve in preview</button><button type="button" onClick={() => moderateReview(selectedReview, "Rejected")} className="rounded-md border border-rose-200 px-4 py-2 text-sm text-rose-700">Reject in preview</button></div>}
        </PreviewDrawer>
      )}

      {confirmation && (
        <PreviewDialog title={confirmation.title} onClose={() => setConfirmation(null)}>
          <p className="text-sm leading-6 text-gray-600">{confirmation.description}</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setConfirmation(null)} className="rounded-md border border-gray-300 px-4 py-2 text-sm">Cancel</button>
            <button type="button" onClick={confirmation.confirm} className={`rounded-md px-4 py-2 text-sm text-white ${confirmation.danger ? "bg-rose-700 hover:bg-rose-800" : "bg-[#710DB1] hover:bg-[#5e0998]"}`}>{confirmation.actionLabel}</button>
          </div>
        </PreviewDialog>
      )}
    </section>
  );
}
