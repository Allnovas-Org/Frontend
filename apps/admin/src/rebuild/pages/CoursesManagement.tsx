import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import CourseReviewDirectory from "../components/CourseReviewDirectory";
import AcademicOperations from "../components/AcademicOperations";
import LearningPathCatalogue from "../components/LearningPathCatalogue";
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
import { Avatar } from "../components/PeoplePreview";
import { loadCourses, loadTutors } from "../data/liveLearning";
import { LiveNotice } from "../components/LiveNotice";
import { useFinancialData } from "../../services/useFinancialData";
import { adminLearningApi } from "../../services/adminLearningApi";
import PreviewPagination from "../components/PreviewPagination";
import { PreviewDialog } from "../components/PreviewDialog";
import {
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
    "Corrections required": "bg-amber-50 text-amber-700",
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
            <AllnovaPremiumSelect name="tutorId" required defaultValue={course?.tutorId ?? ""} className={fieldClass}>
              <option value="" disabled>Select tutor</option>
              {tutors.filter((tutor) => tutor.status === "Verified" || tutor.id === course?.tutorId).map((tutor) => <option key={tutor.id} value={tutor.id}>{tutor.name}</option>)}
            </AllnovaPremiumSelect>
          </label>
          <label className="block text-sm">Category *
            <AllnovaPremiumSelect name="category" required defaultValue={course?.category ?? ""} className={fieldClass}>
              <option value="" disabled>Select category</option>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </AllnovaPremiumSelect>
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
  const courseData = useFinancialData(signal => loadCourses(signal), "complete-course-catalogue");
  const courses = courseData.data ?? [];
  const tutorData = useFinancialData(signal => loadTutors(signal), "tutor-applications");
  const tutors = tutorData.data ?? [];
  const categories = useMemo(
    () => Array.from(new Set(
      courses.map(course => course.category).filter(Boolean)
    )).sort(),
    [courses]
  );
  const setCategories = (_next: string[] | ((current: string[]) => string[])) => {
    // Category taxonomy changes require a dedicated API.
  };
  const [reviews, setReviews] = useState<CourseReview[]>([]);
  const [tab, setTab] = useState<Tab>("courses");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [sort, setSort] = useState("Recently updated");
  const [page, setPage] = useState(1);
  const loading = tab === "courses" ? courseData.loading : tab === "tutors" ? tutorData.loading : false;
  const [notice, setNotice] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const courseDetail = useFinancialData(signal => selectedCourse ? adminLearningApi.publication("courses", selectedCourse.id, signal) : Promise.resolve(null), selectedCourse?.id ?? "none");
  const tutorDetail = useFinancialData(signal => selectedTutor ? adminLearningApi.tutorApplication(Number(selectedTutor.id), signal) : Promise.resolve(null), selectedTutor?.id ?? "none");
  const [selectedReview, setSelectedReview] = useState<CourseReview | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null | undefined>(undefined);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [newCategory, setNewCategory] = useState("");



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
      if (sort === "Enrollments: high to low") return (b.enrollments ?? 0) - (a.enrollments ?? 0);
      if (sort === "Price: low to high") return (a.price ?? 0) - (b.price ?? 0);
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

  function saveCourse(_course: Course) { setNotice("Course creation and editing are not supported by the admin API."); }
  function requestCourseStatus(_course: Course, _status: CourseStatus, _title: string, _actionLabel: string, _danger = false) { setNotice("Publication decisions require the complete curriculum and media review workflow."); }

  const [documentBusy, setDocumentBusy] = useState(false);

  async function downloadTutorEvidence(
    applicationId: number,
    documentId: number
  ) {
    if(documentBusy)return;

    setDocumentBusy(true);

    try {
      const blob = await adminLearningApi.tutorDocument(
        applicationId,
        documentId
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `tutor-document-${documentId}`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        60000
      );
    } catch(e) {
      setNotice(
        e instanceof Error
          ? e.message
          : "Unable to retrieve supporting document."
      );
    } finally {
      setDocumentBusy(false);
    }
  }


  const [verificationBusy, setVerificationBusy] = useState(false);

  async function verifyEvidence(
    kind: "identity" | "professional"
  ) {
    if (!selectedTutor || verificationBusy) return;

    const application = tutorDetail.data?.application;

    if (application?.status !== "submitted") return;

    const documents = Array.isArray(tutorDetail.data?.documents)
      ? tutorDetail.data.documents.filter(
          (doc: Record<string, unknown>) =>
            doc.kind === kind &&
            Number.isSafeInteger(Number(doc.id)) &&
            Number(doc.id) > 0
        )
      : [];

    if (!documents.length) {
      setNotice("No matching verification documents available.");
      return;
    }

    const references = documents.map(
      (doc: Record<string, unknown>) => Number(doc.id)
    );

    const selection = window.prompt(
      `Enter the IDs of the ${kind} documents you personally reviewed. Available IDs: ${references.join(", ")}`
    );

    if (!selection?.trim()) return;

    const ids = [...new Set(
      selection.split(",").map(value => Number(value.trim()))
    )];

    if (!ids.length || ids.some(id => !references.includes(id))) {
      setNotice("Invalid document selection.");
      return;
    }

    const reason = window.prompt(
      "Describe the verification performed and its findings:"
    );

    if (!reason?.trim()) return;

    if (!window.confirm(
      `Confirm that you personally reviewed these documents and verified the applicant's ${kind} evidence?`
    )) return;

    setVerificationBusy(true);

    try {
      await adminLearningApi.verifyTutor(
        Number(selectedTutor.id),
        kind,
        true,
        ids,
        reason.trim()
      );

      setNotice("Verification recorded successfully.");
      tutorDetail.retry();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Verification failed.");
    } finally {
      setVerificationBusy(false);
    }
  }

  async function submitTutorReview(
    decision: "approved" | "rejected" | "corrections_required"
  ) {
    if (!selectedTutor || verificationBusy) return;

    const application = tutorDetail.data?.application;

    if (application?.status !== "submitted") return;

    if (decision === "approved" && (
      application.identity_verified !== true ||
      (
        application.verification_method === "professional" &&
        application.professional_verified !== true
      )
    )) {
      setNotice("Complete the required verification first.");
      return;
    }

    const feedback = window.prompt(
      "Enter your official review feedback:"
    );

    if (!feedback?.trim()) return;

    if (!window.confirm(
      `Confirm tutor review decision: ${decision.replaceAll("_", " ")}?`
    )) return;

    setVerificationBusy(true);

    try {
      await adminLearningApi.reviewTutor(
        Number(selectedTutor.id),
        decision,
        feedback.trim()
      );

      setNotice("Tutor review decision recorded successfully.");
      setSelectedTutor(null);
      window.setTimeout(() => window.location.reload(), 1200);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Tutor review failed.");
    } finally {
      setVerificationBusy(false);
    }
  }


  const [publicationBusy, setPublicationBusy] = useState(false);
  const publicationLock = useRef(false);

  const mediaReview = useFinancialData(
    signal => selectedCourse
      ? adminLearningApi.publicationMedia(selectedCourse.id, signal)
      : Promise.resolve(null),
    selectedCourse?.id ?? "none"
  );

  const [confirmedMedia, setConfirmedMedia] =
    useState<Record<string, boolean>>({});

  const [retrievedMedia, setRetrievedMedia] =
    useState<Record<string, boolean>>({});

  async function reviewLessonMedia(
    lessonId: string,
    media: Record<string, unknown>
  ) {
    if (!selectedCourse || publicationLock.current) return;

    const courseId = selectedCourse.id;
    const key = `${courseId}:${lessonId}`;

    publicationLock.current = true;
    setPublicationBusy(true);

    try {
      const contentType = String(media.content_type ?? "");
      const size = Number(media.size ?? media.size_bytes ?? 0);

      const blob = await adminLearningApi.publicationMediaFile(
        courseId,
        lessonId,
        contentType,
        size
      );

      const extension = contentType === "application/pdf"
        ? "pdf"
        : contentType === "video/webm" ? "webm" : "mp4";

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `lesson-review-${lessonId}.${extension}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        60000
      );

      setRetrievedMedia(previous => ({
        ...previous,
        [key]: true
      }));

      setNotice("Media retrieved. Inspect the file before confirming review.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Media retrieval failed.");
    } finally {
      publicationLock.current = false;
      setPublicationBusy(false);
    }
  }

  async function confirmLessonReview(lessonId: string) {
    if (!selectedCourse || publicationLock.current) return;

    const courseId = selectedCourse.id;
    const key = `${courseId}:${lessonId}`;

    if (!retrievedMedia[key]) return;

    if (!window.confirm(
      "Confirm that you personally inspected this lesson file and completed its review?"
    )) return;

    publicationLock.current = true;
    setPublicationBusy(true);

    try {
      await adminLearningApi.confirmPublicationMedia(
        courseId,
        lessonId
      );

      setConfirmedMedia(previous => ({
        ...previous,
        [key]: true
      }));

      setNotice("Lesson media review confirmed.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Confirmation failed.");
    } finally {
      publicationLock.current = false;
      setPublicationBusy(false);
    }
  }

  async function submitPublicationDecision(
    decision: "published" | "rejected" | "corrections_required"
  ) {
    if (!selectedCourse || publicationLock.current) return;

    if (courseDetail.data?.item?.status !== "under_review") {
      setNotice("This course is not awaiting review.");
      return;
    }

    const feedback = window.prompt(
      "Enter your official curriculum review feedback:"
    );

    if (!feedback?.trim()) return;

    if (!window.confirm(
      decision === "published"
        ? "Confirm that you have reviewed the curriculum, assessments and required media, and wish to publish this course?"
        : `Confirm course decision: ${decision.replaceAll("_", " ")}?`
    )) return;

    publicationLock.current = true;
    setPublicationBusy(true);

    try {
      await adminLearningApi.reviewPublication(
        "courses",
        selectedCourse.id,
        decision,
        feedback.trim()
      );

      setNotice("Publication decision recorded successfully.");
      setSelectedCourse(null);

      window.setTimeout(
        () => window.location.reload(),
        1000
      );
    } catch (e) {
      setNotice(
        e instanceof Error
          ? e.message
          : "Publication requirements are incomplete."
      );
    } finally {
      publicationLock.current = false;
      setPublicationBusy(false);
    }
  }

  function requestTutorDecision(_tutor: Tutor, _status: TutorStatus) { setNotice("Tutor decisions require evidence review and verification."); }
  function moderateReview(_review: CourseReview, _status: ReviewStatus) { setNotice("Admin review moderation is not connected."); }
  function addCategory(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setNotice("Category management is not connected."); }

  const tabs: { value: Tab; label: string }[] = [
    { value: "courses", label: "All Courses" },
    { value: "tutors", label: "Tutors" },
    { value: "categories", label: "Categories" },
    { value: "reviews", label: "Reviews" },
  ];

  return (
    <section className="mx-auto w-full max-w-[1440px] space-y-5 text-sm text-[#160b21]">
      <LiveNotice loading={courseData.loading} error={courseData.error} retry={courseData.retry} note="Course catalogue and publication records." />
      <LiveNotice loading={tutorData.loading} error={tutorData.error} retry={tutorData.retry} note="Tutor applications and verification records." />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-purple-700">Learning management</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">Courses Management</h1>
          <p className="mt-1.5 text-sm text-gray-500">Review courses, tutors, categories, and learner feedback.</p>
        </div>
        {tab === "courses" && (
          <button type="button" disabled title="Admin course creation unavailable" onClick={() => setEditingCourse(null)} className="inline-flex items-center gap-2 rounded-md bg-[#710DB1] px-4 py-2.5 font-medium text-white transition hover:bg-[#5e0998]">
            <Plus size={17} /> Add Course
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total courses", value: courseData.data ? courses.length : "—", icon: BookOpen, tint: "bg-violet-50 text-violet-700" },
          { label: "Published courses", value: courseData.data ? courses.filter(c => c.status === "Published").length : "—", icon: Check, tint: "bg-green-50 text-green-700" },
          { label: "Pending review", value: courseData.data ? courses.filter(c => c.status === "Pending Review").length : "—", icon: Eye, tint: "bg-amber-50 text-amber-700" },
          { label: "Approved tutors", value: tutorData.data ? tutors.filter(t => t.status === "Approved").length : "—", icon: GraduationCap, tint: "bg-pink-50 text-pink-700" },
        ].map(({ label, value, icon: Icon, tint }) => (
          <article key={label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-[0_3px_18px_rgba(27,14,39,0.03)]">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-sm text-gray-500">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tint}`}><Icon size={20} /></span>
            </div>
            <p className="mt-3 text-xs text-gray-400">Learning platform records</p>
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
            <AllnovaPremiumSelect aria-label="Filter by course status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm">
              {["All statuses", "Draft", "Pending Review", "Published", "Rejected", "Archived"].map((status) => <option key={status}>{status}</option>)}
            </AllnovaPremiumSelect>
            <AllnovaPremiumSelect aria-label="Filter by category" value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPage(1); }} className="rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm">
              {["All categories", ...categories].map((category) => <option key={category}>{category}</option>)}
            </AllnovaPremiumSelect>
            <AllnovaPremiumSelect aria-label="Sort courses" value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm">
              {["Recently updated", "Course name"].map((value) => <option key={value}>{value}</option>)}
            </AllnovaPremiumSelect>
          </>}
          {tab === "tutors" && <span className="inline-flex items-center gap-1 text-xs text-gray-500"><ShieldCheck size={15} /> Application review status shown</span>}
        </div>

        {notice && <div role="status" className="flex items-center justify-between gap-3 border-b border-purple-100 bg-purple-50 px-4 py-2.5 text-xs text-purple-900 sm:px-5">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={15} /></button></div>}

        {loading ? (
          <div role="status" className="space-y-3 p-5"><span className="sr-only">Loading live records...</span>{[1, 2, 3].map((row) => <div key={row} className="h-14 animate-pulse rounded-md bg-gray-100" />)}</div>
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
                          <div className="min-w-0"><button type="button" onClick={() => setSelectedCourse(course)} className="max-w-[260px] truncate text-left font-medium hover:text-purple-700">{course.name}</button><p className="mt-1 text-xs text-gray-400">Submitted {course.updated}</p></div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{tutorNames.get(course.tutorId) ?? "Not available"}</td>
                      <td className="px-4 py-3 text-gray-600">{course.category}</td>
                      <td className="px-4 py-3">{"—"}</td>
                      <td className="px-4 py-3">{"—"}</td>
                      <td className="px-4 py-3"><Badge value={course.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button type="button" aria-label={`View ${course.name}`} onClick={() => setSelectedCourse(course)} className="rounded p-2 text-gray-500 hover:bg-purple-50 hover:text-purple-700"><Eye size={16} /></button>
                          <button type="button" aria-label={`Edit ${course.name}`} disabled title="Admin course editing unavailable" onClick={() => setEditingCourse(course)} className="rounded p-2 text-gray-500 hover:bg-purple-50 hover:text-purple-700"><Pencil size={16} /></button>
                          <span title="Additional actions unavailable" className="p-2 text-gray-400"><MoreHorizontal size={16} /></span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!visibleCourses.length && <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">{courses.length ? "No courses match your search or filters." : "No courses awaiting publication review."}</td></tr>}
                </tbody>
              </table>
            </div>
            <PreviewPagination page={currentPage} total={total} size={pageSize} onChange={setPage} />
          </>
        ) : tab === "tutors" ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="bg-[#fbf6ff] text-xs text-gray-600"><tr>{["Tutor", "Specialty", "Courses", "Learners", "Application status", "Actions"].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
                <tbody>
                  {visibleTutors.map((tutor) => (
                    <tr key={tutor.id} className="border-t border-gray-100">
                      <td className="px-4 py-3"><button type="button" onClick={() => setSelectedTutor(tutor)} className="flex items-center gap-2.5 text-left"><Avatar name={tutor.name} /><span><span className="block font-medium">{tutor.name}</span><span className="mt-0.5 block text-xs text-gray-500">{tutor.email}</span></span></button></td>
                      <td className="px-4 py-3 text-gray-600">{tutor.specialty}</td><td className="px-4 py-3">{"—"}</td><td className="px-4 py-3">{"—"}</td><td className="px-4 py-3"><Badge value={tutor.status} /><p className="mt-1 text-[11px] text-gray-500">{"Account activity unavailable"}</p></td>
                      <td className="px-4 py-3"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setSelectedTutor(tutor)} className="text-xs font-medium text-purple-700 hover:underline">Profile</button>{tutor.status === "Pending" && <><button type="button" disabled title="Evidence review required" onClick={() => requestTutorDecision(tutor, "Verified")} className="text-xs font-medium text-green-700 hover:underline">Approve</button><button type="button" disabled title="Evidence review required" onClick={() => requestTutorDecision(tutor, "Rejected")} className="text-xs font-medium text-rose-700 hover:underline">Reject</button></>}</div></td>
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
              <button type="submit" className="inline-flex items-center gap-2 rounded-md bg-[#710DB1] px-4 py-2.5 font-medium text-white" disabled title="Category management is not yet enabled"><Plus size={16} /> Add category</button>
            </form>
            <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-200">
              {categories.map((category) => {
                const used = courses.some((course) => course.category === category);
                return <li key={category} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div><p className="font-medium">{category}</p><p className="mt-1 text-xs text-gray-500">{courses.filter((course) => course.category === category).length} preview courses</p></div>
                  <button type="button" disabled  title="Category management is not yet enabled" className="rounded-md p-2 text-gray-500 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-30"><X size={16} /></button>
                </li>;
              })}
              {!categories.length && <li className="px-4 py-10 text-center text-gray-500">No matching course categories.</li>}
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
                  {!visibleReviews.length && <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">Live student reviews are displayed below.</td></tr>}
                </tbody>
              </table>
            </div>
            <PreviewPagination page={currentPage} total={total} size={pageSize} onChange={setPage} />
          </>
        )}
      </div>

      {editingCourse !== undefined && <CourseForm course={editingCourse} tutors={tutors} categories={categories} onClose={() => setEditingCourse(undefined)} onSave={saveCourse} />}

      {tab === "reviews" && (
        <div className="my-5 rounded-xl border border-gray-200 bg-white p-5">
          <CourseReviewDirectory search={search} />
        </div>
      )}

      <LearningPathCatalogue />

      {selectedCourse && (
        <PreviewDrawer title="Course details" onClose={() => setSelectedCourse(null)}>
          <LiveNotice loading={courseDetail.loading} error={courseDetail.error} retry={courseDetail.retry} note="Review the submitted curriculum and media before making a publication decision." />
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700"><BookOpen size={22} /></span>
            <div className="min-w-0"><Badge value={selectedCourse.status} /><h3 className="mt-2 text-lg font-semibold">{selectedCourse.name}</h3><p className="mt-1 text-sm text-gray-500">{selectedCourse.category} · {selectedCourse.duration}</p></div>
          </div>
          <AcademicOperations
            key={selectedCourse.id}
            kind="courses"
            id={selectedCourse.id}
          />
          <p className="mt-5 text-sm leading-6 text-gray-600">{typeof courseDetail.data?.item?.short_description === "string" ? courseDetail.data.item.short_description : selectedCourse.description}</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg border border-gray-200 p-4 text-sm">
            <div><dt className="text-xs text-gray-500">Tutor</dt><dd className="mt-1 font-medium">{tutorNames.get(selectedCourse.tutorId) ?? "Not available"}</dd></div>
            <div><dt className="text-xs text-gray-500">Enrollments</dt><dd className="mt-1 font-medium">{"—"}</dd></div>
            <div><dt className="text-xs text-gray-500">Price</dt><dd className="mt-1 font-medium">{"—"}</dd></div>
            <div><dt className="text-xs text-gray-500">Submitted</dt><dd className="mt-1 font-medium">{selectedCourse.updated}</dd></div>
          </dl>
          <p className="mt-5 text-xs text-gray-500">Publication decisions are disabled until full curriculum and media review is connected.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" disabled title="Admin course editing unavailable" onClick={() => { setEditingCourse(selectedCourse); setSelectedCourse(null); }} className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm"><Pencil size={15} /> Edit</button>
            {selectedCourse.status === "Draft" && <button type="button" disabled title="Full curriculum and media review required" onClick={() => requestCourseStatus(selectedCourse, "Pending Review", "Submit course for review", "Submit in preview")} className="inline-flex items-center gap-2 rounded-md bg-[#710DB1] px-3 py-2 text-sm text-white">Submit for review</button>}

            {selectedCourse.status === "Pending Review" && (
              <section className="w-full space-y-4">

                <div className="rounded-lg border border-gray-200 p-4">
                  <h4 className="text-sm font-semibold">
                    Curriculum and assessments
                  </h4>

                  <p className="mt-1 text-xs text-gray-500">
                    Review the submitted curriculum and assessment
                    information before publication.
                  </p>

                  {courseDetail.data && (
                    <details className="mt-3">
                      <summary className="cursor-pointer text-sm font-medium text-purple-700">
                        View submitted curriculum and assessments
                      </summary>

                      <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded bg-gray-50 p-3 text-xs">
                        {JSON.stringify(
                          Object.fromEntries(
                            Object.entries(courseDetail.data)
                              .filter(([key]) => key !== "item")
                          ),
                          null,
                          2
                        )}
                      </pre>
                    </details>
                  )}
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <h4 className="text-sm font-semibold">
                    Lesson media review
                  </h4>

                  <LiveNotice
                    loading={mediaReview.loading}
                    error={mediaReview.error}
                    retry={mediaReview.retry}
                  />

                  <div className="mt-3 space-y-3">
                    {Array.isArray(mediaReview.data?.results) &&
                      mediaReview.data.results.map(
                        (lesson: Record<string, unknown>) => {
                          const id = String(lesson.lesson_id);
                          const key = `${selectedCourse.id}:${id}`;
                          const media = lesson.media as
                            Record<string, unknown> | null;

                          return (
                            <div
                              key={id}
                              className="rounded-md border border-gray-100 p-3"
                            >
                              <p className="text-sm font-medium">
                                {String(lesson.lesson_title)}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                {String(lesson.lesson_kind)}
                                {" · "}
                                {confirmedMedia[key]
                                  ? "Review confirmed"
                                  : media
                                    ? "Review required"
                                    : "Media unavailable"}
                              </p>

                              <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  disabled={publicationBusy || !media}
                                  onClick={() => {
                                    if (media) void reviewLessonMedia(id, media);
                                  }}
                                  className="rounded border border-purple-200 px-3 py-2 text-xs text-purple-700 disabled:opacity-40"
                                >
                                  Download for review
                                </button>

                                <button
                                  type="button"
                                  disabled={
                                    publicationBusy ||
                                    !retrievedMedia[key] ||
                                    confirmedMedia[key]
                                  }
                                  onClick={() => void confirmLessonReview(id)}
                                  className="rounded border border-green-200 px-3 py-2 text-xs text-green-700 disabled:opacity-40"
                                >
                                  Confirm review
                                </button>
                              </div>
                            </div>
                          );
                        }
                      )
                    }

                    {Array.isArray(mediaReview.data?.results) &&
                      mediaReview.data.results.length === 0 && (
                        <p className="text-xs text-gray-500">
                          No video or PDF lessons require media review.
                        </p>
                      )
                    }
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={
                      publicationBusy ||
                      courseDetail.loading ||
                      mediaReview.loading ||
                      !!courseDetail.error ||
                      !!mediaReview.error ||
                      courseDetail.data?.item?.status !== "under_review" ||
                      !Array.isArray(mediaReview.data?.results)
                    }
                    onClick={() => void submitPublicationDecision("published")}
                    className="rounded-md bg-green-700 px-4 py-2 text-sm text-white disabled:opacity-40"
                  >
                    Publish course
                  </button>

                  <button
                    type="button"
                    disabled={publicationBusy || courseDetail.data?.item?.status !== "under_review"}
                    onClick={() => void submitPublicationDecision("corrections_required")}
                    className="rounded-md border border-amber-200 px-3 py-2 text-sm text-amber-700 disabled:opacity-40"
                  >
                    Request corrections
                  </button>

                  <button
                    type="button"
                    disabled={publicationBusy || courseDetail.data?.item?.status !== "under_review"}
                    onClick={() => void submitPublicationDecision("rejected")}
                    className="rounded-md border border-rose-200 px-3 py-2 text-sm text-rose-700 disabled:opacity-40"
                  >
                    Reject course
                  </button>
                </div>
              </section>
            )}

            {selectedCourse.status === "Published" && <button type="button" disabled title="Full curriculum and media review required" onClick={() => requestCourseStatus(selectedCourse, "Archived", "Archive course", "Archive in preview", true)} className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm"><Archive size={15} /> Archive</button>}
            {(selectedCourse.status === "Rejected" || selectedCourse.status === "Archived") && <button type="button" disabled title="Full curriculum and media review required" onClick={() => requestCourseStatus(selectedCourse, "Draft", "Return course to draft", "Return to draft")} className="rounded-md border border-gray-300 px-3 py-2 text-sm">Return to draft</button>}
          </div>
        </PreviewDrawer>
      )}

      {selectedTutor && (
        <PreviewDrawer title="Tutor profile" onClose={() => setSelectedTutor(null)}>
          <LiveNotice loading={tutorDetail.loading} error={tutorDetail.error} retry={tutorDetail.retry} note="Review the supporting documents before making a verification decision." />
          <div className="flex items-center gap-3"><Avatar name={selectedTutor.name} /><div><h3 className="font-semibold">{selectedTutor.name}</h3><p className="text-xs text-gray-500">{selectedTutor.email}</p></div><div className="ml-auto"><Badge value={selectedTutor.status} /></div></div>
          <div className="mt-6 rounded-lg border border-gray-200 p-4">
            <p className="text-xs text-gray-500">Specialty</p><p className="mt-1 font-medium">{selectedTutor.specialty}</p>
            <p className="mt-4 text-xs text-gray-500">Profile summary</p><p className="mt-1 leading-6 text-gray-600">{selectedTutor.bio}</p><p className="mt-3 text-xs text-gray-500">Application status: {typeof tutorDetail.data?.application?.status === "string" ? tutorDetail.data.application.status : "Not available"}</p><p className="mt-1 text-xs text-gray-500">Supporting documents: {Array.isArray(tutorDetail.data?.documents) ? tutorDetail.data.documents.length : "Not available"}</p>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-gray-100 pt-4"><div><p className="text-xs text-gray-500">Courses</p><p className="mt-1 font-semibold">{"—"}</p></div><div><p className="text-xs text-gray-500">Learners</p><p className="mt-1 font-semibold">{"—"}</p></div><div><p className="text-xs text-gray-500">Account</p><p className="mt-1 font-semibold">{"Not available"}</p></div></div>
          </div>
          <p className="mt-5 text-xs text-gray-500">Publication and tutor decisions require the appropriate permissions and completed verification.</p>

          <section className="mt-5 rounded-lg border border-gray-200 p-4">
            <h4 className="text-sm font-semibold">
              Supporting documents
            </h4>

            <p className="mt-1 text-xs text-gray-500">
              Confidential verification evidence.
              Download only when required for official review.
            </p>

            <div className="mt-3 space-y-2">
              {Array.isArray(tutorDetail.data?.documents) &&
                tutorDetail.data.documents.map(
                  (doc: Record<string, unknown>, index: number) => (
                    <div
                      key={String(doc.id ?? index)}
                      className="flex items-center justify-between gap-3 rounded-md border border-gray-100 p-3"
                    >
                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium">
                          {String(
                            doc.document_type ??
                            doc.kind ??
                            `Document ${index + 1}`
                          )}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {String(doc.status ?? "")}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={
                          documentBusy ||
                          !Number.isSafeInteger(Number(doc.id)) ||
                          Number(doc.id) <= 0
                        }
                        onClick={() => void downloadTutorEvidence(
                          Number(selectedTutor.id),
                          Number(doc.id)
                        )}
                        className="rounded-md border border-purple-200 px-3 py-2 text-xs font-medium text-purple-700 disabled:opacity-40"
                      >
                        Download
                      </button>
                    </div>
                  )
                )
              }

              {Array.isArray(tutorDetail.data?.documents) &&
                tutorDetail.data.documents.length === 0 &&
                <p className="py-3 text-xs text-gray-500">
                  No supporting documents available.
                </p>
              }
            </div>
          </section>


          {tutorDetail.data?.application?.status === "submitted" && (
            <section className="mt-5 rounded-lg border border-gray-200 p-4">
              <h4 className="text-sm font-semibold">
                Verification and review
              </h4>

              <div className="mt-3 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span>
                    Identity: {
                      tutorDetail.data.application.identity_verified === true
                        ? "Verified" : "Pending"
                    }
                  </span>

                  <button
                    type="button"
                    disabled={verificationBusy || documentBusy}
                    onClick={() => void verifyEvidence("identity")}
                    className="rounded border border-purple-200 px-3 py-2 text-xs text-purple-700 disabled:opacity-40"
                  >
                    Verify identity
                  </button>
                </div>

                {tutorDetail.data.application.verification_method === "professional" && (
                  <div className="flex items-center justify-between gap-3">
                    <span>
                      Professional: {
                        tutorDetail.data.application.professional_verified === true
                          ? "Verified" : "Pending"
                      }
                    </span>

                    <button
                      type="button"
                      disabled={verificationBusy || documentBusy}
                      onClick={() => void verifyEvidence("professional")}
                      className="rounded border border-purple-200 px-3 py-2 text-xs text-purple-700 disabled:opacity-40"
                    >
                      Verify qualifications
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={
                    verificationBusy ||
                    documentBusy ||
                    tutorDetail.data.application.identity_verified !== true ||
                    (
                      tutorDetail.data.application.verification_method === "professional" &&
                      tutorDetail.data.application.professional_verified !== true
                    )
                  }
                  onClick={() => void submitTutorReview("approved")}
                  className="rounded-md bg-green-700 px-4 py-2 text-sm text-white disabled:opacity-40"
                >
                  Approve tutor
                </button>

                <button
                  type="button"
                  disabled={verificationBusy || documentBusy}
                  onClick={() => void submitTutorReview("corrections_required")}
                  className="rounded-md border border-amber-200 px-3 py-2 text-sm text-amber-700 disabled:opacity-40"
                >
                  Request corrections
                </button>

                <button
                  type="button"
                  disabled={verificationBusy || documentBusy}
                  onClick={() => void submitTutorReview("rejected")}
                  className="rounded-md border border-rose-200 px-3 py-2 text-sm text-rose-700 disabled:opacity-40"
                >
                  Reject
                </button>
              </div>
            </section>
          )}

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
