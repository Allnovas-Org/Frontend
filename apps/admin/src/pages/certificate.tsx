import AllnovaPremiumSelect from "../../../../shared/ui/PremiumSelect";
import { useRef } from "react";
import { adminCertificateApi as api } from "../services/adminLearningApi";
import {
  useCertificateDashboard,
  certificateError,
  type CertificateKind,
  type EligibilityRecord,
  type IssuedCertificate,
  type CertificateAuditEvent,
} from "../hooks/useCertificateDashboard";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Download,
  FileBadge,
  FileCheck2,
  GraduationCap,
  Mail,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import allnovaLogo from "../assets/AllNova black 2 (1).png";

type CertificateStatus =
  "Eligible" | "Pending Review" | "Issued" | "Revoked";

type CertificateStudent = {
  id: string;
  studentId: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  courseShort: string;
  tutor: string;
  enrolledAt: string;
  completedAt: string;
  kind: CertificateKind;
  checks: { progress: number | null };
  status: CertificateStatus;
  eligible: boolean;
  certificateRef?: string;
  issuedAt?: string;
  verificationUrl?: string;
  blockers: string[];
  evidence: Record<string, unknown> | null;
  downloadAvailable: boolean;
};

type MainTab = "Eligible Students" | "Issued Certificates";
type DialogState = { kind: "issue"; studentId: string } | null;

const dateLabel = (value: string) => {
  if (!value || value === "—") return "—";
  const date = new Date(
    value.length === 10 ? `${value}T12:00:00` : value
  );
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric"
  }).format(date);
};

function fromEligibility(record: EligibilityRecord): CertificateStudent {
  return {
    id: record.enrollment_id,
    studentId: record.student_id,
    name: record.student_name || "Name unavailable",
    email: record.student_email || "—",
    phone: "—",
    course: record.title,
    courseShort: record.kind === "course" ? "Course" : "Learning Path",
    tutor: "—",
    enrolledAt: record.enrolled_at,
    completedAt: "—",
    kind: record.kind,
    checks: { progress: record.progress_percentage },
    status: record.eligible ? "Eligible" : "Pending Review",
    eligible: record.eligible,
    blockers: record.blockers,
    evidence: record.requirements,
    downloadAvailable: false,
  };
}

function fromCertificate(record: IssuedCertificate): CertificateStudent {
  return {
    id: record.id,
    studentId: record.student_id || "—",
    name: record.recipient_name,
    email: "—",
    phone: "—",
    course: record.title,
    courseShort: record.kind === "course" ? "Course" : "Learning Path",
    tutor: "—",
    enrolledAt: "—",
    completedAt: "—",
    kind: record.kind,
    checks: { progress: null },
    status: record.status === "issued" ? "Issued" : "Revoked",
    eligible: false,
    certificateRef: record.verification_id,
    issuedAt: record.issued_at,
    verificationUrl: record.verification_url,
    blockers: [],
    evidence: record.completion_evidence || null,
    downloadAvailable: record.download_available,
  };
}

const initials = (name: string) =>
  name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();

const isEligible = (student: CertificateStudent) =>
  student.eligible && student.status === "Eligible";

function CertificateManagement() {
  const [mainTab, setMainTab] = useState<MainTab>("Eligible Students");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [kind, setKind] = useState<CertificateKind>("course");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [generateSearch, setGenerateSearch] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);
  const actionLock = useRef(false);

  const [certificateDetail, setCertificateDetail] =
    useState<IssuedCertificate | null>(null);

  const [auditEvents, setAuditEvents] =
    useState<CertificateAuditEvent[]>([]);

  const [auditPage, setAuditPage] = useState(1);
  const [auditCount, setAuditCount] = useState(0);
  const [auditError, setAuditError] = useState("");
  const [auditLoading, setAuditLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [detailLoading, setDetailLoading] = useState(false);

  const [revokeOpen, setRevokeOpen] = useState(false);
  const [revokeReason, setRevokeReason] = useState("");
  const [revokeError, setRevokeError] = useState("");

  const [pdfUrl, setPdfUrl] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState("");

  const apiStatus =
    statusFilter === "Issued" ? "issued" :
    statusFilter === "Revoked" ? "revoked" :
    statusFilter === "Eligible" ? "eligible" :
    statusFilter === "Pending Review" ? "pending" : "";

  const data = useCertificateDashboard(
    mainTab, kind, page, search, apiStatus, revision
  );

  const students = useMemo(
    () => mainTab === "Eligible Students"
      ? data.eligibility.map(fromEligibility)
      : data.certificates.map(fromCertificate),
    [mainTab, data.eligibility, data.certificates]
  );

  const persistenceWarning =
    data.error || data.statisticsError;

  const selectedRecord =
    students.find(student => student.id === selectedId) ?? null;

  const selectedStudent =
    selectedRecord && certificateDetail?.id === selectedRecord.id
      ? fromCertificate(certificateDetail)
      : selectedRecord;

  const selectedCertificateId =
    selectedRecord &&
    ["Issued", "Revoked"].includes(selectedRecord.status)
      ? selectedRecord.id : null;

  useEffect(() => {
    setCertificateDetail(null);
    setDetailError("");
    setDetailLoading(false);

    if (!selectedCertificateId) return;

    const controller = new AbortController();

    setDetailLoading(true);

    api.detail(selectedCertificateId, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setCertificateDetail(result);
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setDetailError(certificateError(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setDetailLoading(false);
        }
      });

    return () => controller.abort();
  }, [selectedCertificateId, revision]);

  useEffect(() => {
    setAuditEvents([]);
    setAuditCount(0);
    setAuditError("");
    setAuditLoading(false);

    if (!selectedCertificateId) return;

    const controller = new AbortController();

    setAuditLoading(true);

    api.audit(
      selectedCertificateId, auditPage, controller.signal
    )
      .then(result => {
        if (!controller.signal.aborted) {
          setAuditEvents(result.results);
          setAuditCount(result.count);
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setAuditError(certificateError(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setAuditLoading(false);
        }
      });

    return () => controller.abort();
  }, [selectedCertificateId, auditPage, revision]);

  useEffect(() => {
    setRevokeOpen(false);
    setRevokeReason("");
    setRevokeError("");
    setAuditPage(1);
  }, [selectedCertificateId]);

  const previewStudent =
    students.find(student => student.id === previewId) ?? null;

  const officialPreviewId =
    previewStudent?.status === "Issued"
      && previewStudent.downloadAvailable
      ? previewStudent.id : null;

  useEffect(() => {
    setPdfUrl("");
    setPdfError("");
    setPdfLoading(false);

    if (!officialPreviewId) return;

    const controller = new AbortController();
    let objectUrl = "";

    setPdfLoading(true);

    api.download(officialPreviewId, controller.signal)
      .then(blob => {
        if (controller.signal.aborted) return;

        objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setPdfError(certificateError(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setPdfLoading(false);
        }
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [officialPreviewId, revision]);

  useEffect(() => {
    if (!selectedId && !dialog && !generateOpen && !previewId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !actionLock.current) {
        setRevokeOpen(false);
        setSelectedId(null);
        setDialog(null);
        setGenerateOpen(false);
        setPreviewId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, dialog, generateOpen, previewId]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const visibleStudents = students.filter(
    student => statusFilter === "All statuses"
      || student.status === statusFilter
  );

  const generateCandidates = students.filter(student =>
    isEligible(student)
    && `${student.name} ${student.course}`
      .toLowerCase().includes(generateSearch.toLowerCase())
  );

  const formatCount = (value?: number | null) =>
    value == null ? "—" : value.toLocaleString();

  const stats = [
    { title: "Eligible Students", value: formatCount(data.statistics?.eligible_students), detail: "All requirements satisfied", icon: GraduationCap, tone: "bg-violet-50 text-violet-700" },
    { title: "Certificates Issued", value: formatCount(data.statistics?.certificates_issued), detail: "Valid official certificates", icon: Award, tone: "bg-indigo-50 text-indigo-700" },
    { title: "Pending Requirements", value: formatCount(data.statistics?.pending_students), detail: "Completion requirements outstanding", icon: Clock3, tone: "bg-amber-50 text-amber-700" },
    { title: "Issued This Month", value: formatCount(data.statistics?.issued_this_month), detail: "Valid certificates issued this month", icon: FileCheck2, tone: "bg-emerald-50 text-emerald-700" },
  ];

  const closeDrawer = () => {
    if (actionLock.current) return;
    setSelectedId(null);
    setRevokeOpen(false);
    setPreviewId(null);
  };

  const revokeCertificate = async () => {
    if (
      !selectedCertificateId
      || certificateDetail?.id !== selectedCertificateId
      || !certificateDetail.can_revoke
      || actionLock.current
    ) return;

    const reason = revokeReason.trim();

    if (!reason || reason.length > 3000) {
      setRevokeError("Enter a reason of 1–3000 characters.");
      return;
    }

    actionLock.current = true;
    setBusy(true);
    setRevokeError("");

    try {
      await api.revoke(selectedCertificateId, reason);

      setRevokeOpen(false);
      setRevokeReason("");
      setSelectedId(null);
      setPreviewId(null);
      setToast("Certificate revoked successfully.");
      setPage(1);
      setRevision(value => value + 1);
    } catch (error) {
      setRevokeError(certificateError(error));
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  };

  const openStudent = (student: CertificateStudent) => {
    setSelectedId(student.id);
    setGenerateOpen(false);
  };

  const issueCertificate = async (studentId: string) => {
    const student = students.find(item => item.id === studentId);

    if (!student || !isEligible(student)
        || !data.statistics?.can_issue || actionLock.current) {
      return;
    }

    actionLock.current = true;
    setBusy(true);

    try {
      await api.issue(student.kind, student.id);
      setDialog(null);
      setSelectedId(null);
      setGenerateOpen(false);
      setToast("Official certificate issued successfully.");
      setMainTab("Issued Certificates");
      setStatusFilter("All statuses");
      setSearch("");
      setPage(1);
      setRevision(value => value + 1);
    } catch (error) {
      setDialog(null);
      setSelectedId(null);
      setToast(certificateError(error));
      setRevision(value => value + 1);
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  };

  const downloadCertificatePdf = async (
    student: CertificateStudent,
    _preview = false,
  ) => {
    if (student.status !== "Issued"
        || !student.downloadAvailable || actionLock.current) {
      return;
    }

    actionLock.current = true;
    setBusy(true);

    try {
      const blob = await api.download(student.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `certificate-${student.id}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setToast("Official certificate downloaded.");
    } catch (error) {
      setToast(certificateError(error));
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  };

  const viewAll = () => {
    setPage(1);
    setSearch("");
    setStatusFilter("All statuses");
  };

  return (
    <div className="space-y-5 pb-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-[28px]">Certificate Management</h1>
          <p className="mt-1.5 text-sm text-gray-500">Review student eligibility, issue official certificates, and manage certificate records.</p>
        </div>
        <button
          type="button"
          disabled={busy || !data.statistics?.can_issue}
          onClick={() => {
            setMainTab("Eligible Students");
            setStatusFilter("All statuses");
            setGenerateSearch("");
            setGenerateOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#7600C9] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6400AA] focus:outline-none focus:ring-2 focus:ring-violet-300 focus:ring-offset-2"
        >
          <FileBadge size={17} /> Generate Certificate
        </button>
      </header>

      {persistenceWarning && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <span>{persistenceWarning}</span>
        </div>
      )}
      <div className="rounded-lg border border-violet-100 bg-violet-50/60 px-3 py-2 text-[11px] leading-5 text-violet-900">
        Certificates are issued only after server-validated completion requirements.
        {data.statistics?.eligibility_counts_available === false
          && " Eligibility totals are temporarily unavailable."}
        <button type="button"
          onClick={() => setRevision(value => value + 1)}
          className="ml-2 font-semibold text-violet-700">
          Refresh
        </button>
      </div>

      <section aria-label="Certificate statistics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, detail, icon: Icon, tone }) => (
          <article key={title} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium text-gray-500">{title}</p>
              <span className={`rounded-lg p-2 ${tone}`}><Icon size={17} /></span>
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-gray-900">{value}</p>
            <p className="mt-2 text-[10px] text-gray-500">{detail}</p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1" role="tablist" aria-label="Certificate records">
              {(["Eligible Students", "Issued Certificates"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={mainTab === tab}
                  onClick={() => { setMainTab(tab); setStatusFilter("All statuses"); setPage(1); }}
                  className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                    mainTab === tab ? "bg-white text-violet-800 shadow-sm ring-1 ring-gray-200" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <span className="text-xs text-gray-500">{data.loading ? "Loading..." : `${data.count} records`}</span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <AllnovaPremiumSelect aria-label="Certificate type"
              value={kind}
              onChange={event => {
                setKind(event.target.value as CertificateKind);
                setPage(1);
                setSelectedId(null);
              }}
              className="rounded-lg border border-gray-200 px-3 py-2 text-xs">
              <option value="course">Courses</option>
              <option value="path">Learning Paths</option>
            </AllnovaPremiumSelect>
            <label className="relative block sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                placeholder="Search students, courses..."
                aria-label="Search certificate records"
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-xs outline-none placeholder:text-gray-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </label>
            <label className="relative block sm:w-40">
              <AllnovaPremiumSelect
                aria-label="Filter by certificate status"
                value={statusFilter}
                onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}
                className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-3 pr-8 text-xs text-gray-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              >
                <option>All statuses</option>
                {(mainTab === "Eligible Students"
                  ? ["Eligible", "Pending Review"]
                  : ["Issued", "Revoked"]
                ).map(status => <option key={status}>{status}</option>)}
              </AllnovaPremiumSelect>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-900">{mainTab === "Eligible Students" ? "Student Records" : "Issued Certificates"}</h2>
            <p className="mt-1 text-[11px] text-gray-500">{mainTab === "Eligible Students" ? "Review completion requirements before issuing." : "Official certificate records and verification status."}</p>
          </div>
          <button type="button" onClick={viewAll} className="text-xs font-medium text-violet-700 hover:text-violet-900">View All</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] border-collapse text-left">
            <thead>
              <tr className="border-y border-gray-200 bg-violet-50/60">
                {["Student", "Course", "Tutor", "Progress", "Completed", "Status", "Action"].map((heading) => (
                  <th key={heading} scope="col" className="whitespace-nowrap px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-gray-600 first:pl-5 last:pr-5">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleStudents.map((student) => (
                <tr key={student.id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50/70">
                  <td className="px-3 py-3 pl-5">
                    <div className="flex min-w-[170px] items-center gap-2.5">
                      <Avatar name={student.name} />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-gray-900">{student.name}</p>
                        <p className="mt-0.5 truncate text-[10px] text-gray-500">{student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <p className="max-w-[180px] truncate text-xs font-medium text-gray-800">{student.course}</p>
                    <p className="mt-0.5 text-[10px] text-gray-500">{student.courseShort}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span className="inline-flex items-center gap-2 text-xs text-gray-700"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-[9px] font-semibold text-indigo-700">{initials(student.tutor)}</span>{student.tutor}</span>
                  </td>
                  <td className="px-3 py-3">
                    <Progress value={student.checks.progress} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-xs text-gray-700">{dateLabel(student.completedAt)}</td>
                  <td className="whitespace-nowrap px-3 py-3"><StatusBadge status={student.status} /></td>
                  <td className="whitespace-nowrap px-3 py-3 pr-5">
                    <div className="flex items-center gap-2">
                      {student.status === "Eligible" && isEligible(student) && data.statistics?.can_issue && (
                        <button type="button" onClick={() => openStudent(student)} className="rounded-full bg-violet-700 px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-violet-800">Issue</button>
                      )}
                      {student.status === "Pending Review" && (
                        <button type="button" onClick={() => openStudent(student)} className="rounded-full bg-gray-100 px-3 py-1.5 text-[10px] font-medium text-gray-600 hover:bg-gray-200">Review</button>
                      )}
                      {student.status === "Revoked" && (
                        <span className="rounded-full bg-gray-100 px-3 py-1.5 text-[10px] text-gray-500">Revoked</span>
                      )}
                      {student.status === "Issued" && (
                        <span className="rounded-full bg-gray-100 px-3 py-1.5 text-[10px] text-gray-500">Issued</span>
                      )}
                      <button type="button" onClick={() => openStudent(student)} className="px-1 text-[10px] font-medium text-violet-700 hover:text-violet-900">View</button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleStudents.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-14 text-center text-sm text-gray-500">{data.loading ? "Loading certificate records..."
                  : data.error ? "Unable to load certificate records."
                  : search ? "No matching certificate records."
                  : "No certificate records in this view."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-gray-100 p-3">
          <button type="button" disabled={page <= 1 || data.loading}
            onClick={() => setPage(value => value - 1)}
            className="rounded-lg border px-3 py-2 text-xs disabled:opacity-40">
            Previous
          </button>
          <span className="text-xs text-gray-500">
            Page {page} of {Math.max(1, Math.ceil(data.count / 25))}
          </span>
          <button type="button" disabled={page * 25 >= data.count || data.loading}
            onClick={() => setPage(value => value + 1)}
            className="rounded-lg border px-3 py-2 text-xs disabled:opacity-40">
            Next
          </button>
        </div>
        {mainTab === "Eligible Students" && statusFilter !== "All statuses" && (
          <p className="px-4 pb-3 text-[10px] text-gray-500">
            Eligibility filters evaluate matching enrollment records. Narrow your search if necessary.
          </p>
        )}
      </section>

      {selectedStudent && (
        <div className="fixed inset-0 z-[70] flex justify-end bg-gray-950/40" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDrawer(); }}>
          <aside role="dialog" aria-modal="true" aria-labelledby="certificate-drawer-title" className="flex h-full w-full max-w-[500px] flex-col bg-white shadow-2xl">
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={selectedStudent.name} large />
                <div className="min-w-0">
                  <h2 id="certificate-drawer-title" className="truncate text-sm font-semibold text-gray-900">{selectedStudent.name}</h2>
                  <p className="mt-0.5 truncate text-[10px] text-gray-500">{selectedStudent.course}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <StatusBadge status={selectedStudent.status} />
                <button type="button" aria-label="Close student details" onClick={closeDrawer} className="rounded-md border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50"><X size={15} /></button>
              </div>
            </header>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
              <StateBanner student={selectedStudent} />

              {detailLoading && (
                <p className="text-xs text-gray-500">
                  Loading official certificate details...
                </p>
              )}

              {detailError && (
                <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  {detailError}
                </div>
              )}

              {certificateDetail?.id === selectedStudent.id && (
                <section>
                  <SectionHeading>Official Certificate Information</SectionHeading>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <InfoCard label="Issuer" value={certificateDetail.issuer_name} />
                    <InfoCard label="Issued" value={dateLabel(certificateDetail.issued_at)} />
                    <InfoCard label="Verification ID" value={certificateDetail.verification_id} />
                    <InfoCard label="Status" value={certificateDetail.status} />
                  </div>
                  {certificateDetail.revoked_at && (
                    <div className="mt-2 space-y-2">
                      <InfoCard label="Revoked" value={dateLabel(certificateDetail.revoked_at)} />
                      <InfoCard label="Revoked by" value={certificateDetail.revoked_by || "—"} />
                      <InfoCard label="Revocation reason" value={certificateDetail.revocation_reason || "—"} />
                    </div>
                  )}
                </section>
              )}

              <section>
                <SectionHeading>Student Information</SectionHeading>
                <div className="mt-2 rounded-xl border border-gray-200 bg-gray-50/70 p-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={selectedStudent.name} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-gray-900">{selectedStudent.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-gray-500"><Mail size={11} />{selectedStudent.email}</p>
                      <p className="mt-0.5 text-[10px] font-medium text-violet-700">{selectedStudent.courseShort}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <InfoCard label="Phone" value={selectedStudent.phone} />
                  <InfoCard label="Student ID" value={selectedStudent.studentId} />
                </div>
              </section>

              <section>
                <SectionHeading>Course Information</SectionHeading>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <InfoCard label="Course" value={selectedStudent.course} />
                  <InfoCard label="Tutor" value={selectedStudent.tutor} />
                  <InfoCard label="Enrolled" value={dateLabel(selectedStudent.enrolledAt)} />
                  <InfoCard label="Completed" value={dateLabel(selectedStudent.completedAt)} />
                </div>
              </section>

              <section>
                <SectionHeading>Eligibility Checklist</SectionHeading>
                <div className="mt-2 space-y-1.5">
                  <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs">
                    {selectedStudent.status === "Eligible"
                      ? "All certification requirements validated by the server."
                      : selectedStudent.status === "Issued"
                        ? "Official certificate issued."
                        : selectedStudent.status === "Revoked"
                          ? "Certificate revoked."
                          : "Certification requirements are incomplete."}
                  </div>
                  {selectedStudent.blockers.map(blocker => (
                    <div key={blocker} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                      {blocker}
                    </div>
                  ))}
                  {Object.entries(selectedStudent.evidence || {}).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-3 py-2 text-[10px]">
                      <span>{key.replace(/_/g, " ")}</span>
                      <span className="break-all text-right">
                        {value === null ? "—" : typeof value === "boolean"
                          ? value ? "Yes" : "No"
                          : typeof value === "object"
                            ? JSON.stringify(value)
                            : String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <SectionHeading>Performance Summary</SectionHeading>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <MetricCard value={selectedStudent.checks.progress == null ? "—" : `${selectedStudent.checks.progress}%`} label="Course Progress" />
                  <MetricCard value="—" label="Quiz Average" />
                  <MetricCard value="—" label="Assignments" />
                  <MetricCard value="—" label="Attendance" />
                </div>
              </section>

              {selectedCertificateId && (
                <section>
                  <SectionHeading>Certificate Audit History</SectionHeading>

                  <div className="mt-2 space-y-2">
                    {auditLoading && (
                      <p className="text-xs text-gray-500">Loading audit history...</p>
                    )}

                    {auditError && (
                      <p role="alert" className="text-xs text-rose-700">{auditError}</p>
                    )}

                    {!auditLoading && !auditError && auditEvents.length === 0 && (
                      <p className="text-xs text-gray-500">No recorded administrative activity.</p>
                    )}

                    {auditEvents.map(event => (
                      <div key={event.id} className="rounded-lg border border-gray-200 bg-gray-50/70 p-3">
                        <div className="flex justify-between gap-2">
                          <span className="text-xs font-semibold capitalize text-gray-800">
                            {event.action.replace(/_/g, " ")}
                          </span>
                          <span className="text-[10px] text-gray-500">
                            {new Date(event.created_at).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 break-all text-[10px] text-gray-500">
                          Actor: {event.actor_id || "Unavailable"}
                        </p>
                        {event.new_status && (
                          <p className="mt-1 text-[10px] text-gray-600">
                            {event.previous_status
                              ? `${event.previous_status} → `
                              : ""}
                            {event.new_status}
                          </p>
                        )}
                      </div>
                    ))}

                    <div className="flex items-center justify-between">
                      <button type="button"
                        disabled={auditPage <= 1 || auditLoading}
                        onClick={() => setAuditPage(value => value - 1)}
                        className="rounded-lg border px-2 py-1.5 text-[10px] disabled:opacity-40">
                        Previous
                      </button>
                      <span className="text-[10px] text-gray-500">
                        Page {auditPage}
                      </span>
                      <button type="button"
                        disabled={auditPage * 25 >= auditCount || auditLoading}
                        onClick={() => setAuditPage(value => value + 1)}
                        className="rounded-lg border px-2 py-1.5 text-[10px] disabled:opacity-40">
                        Next
                      </button>
                    </div>
                  </div>
                </section>
              )}

              <section>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <SectionHeading>Certificate Preview</SectionHeading>
                  <button type="button" onClick={() => setPreviewId(selectedStudent.id)} className="text-[10px] font-medium text-violet-700 hover:text-violet-900">Expand preview</button>
                </div>
                {selectedStudent.status === "Issued" ? (
                  <div className="rounded-xl border border-violet-200 bg-violet-50 p-5 text-center">
                    <Award className="mx-auto mb-2 text-violet-700" size={28} />
                    <p className="text-xs font-semibold text-violet-900">
                      Official certificate available
                    </p>
                    <button type="button"
                      onClick={() => setPreviewId(selectedStudent.id)}
                      className="mt-3 rounded-lg bg-[#7600C9] px-4 py-2 text-xs font-semibold text-white">
                      Open official PDF
                    </button>
                  </div>
                ) : selectedStudent.status === "Revoked" ? (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                    This certificate has been revoked. Official PDF access is disabled.
                  </div>
                ) : (
                  <CertificateArtwork student={selectedStudent} />
                )}
                {selectedStudent.verificationUrl && (
                  <a href={selectedStudent.verificationUrl}
                    target="_blank" rel="noopener noreferrer"
                    className="mt-2 block break-all text-xs font-medium text-violet-700">
                    Open official verification page
                  </a>
                )}
              </section>
            </div>

            <footer className="shrink-0 border-t border-gray-100 bg-white p-3 sm:px-5">
              {selectedStudent.status === "Eligible" && isEligible(selectedStudent) && data.statistics?.can_issue && (
                <>
                  <button type="button" onClick={() => setDialog({ kind: "issue", studentId: selectedStudent.id })} className="w-full rounded-lg bg-[#7600C9] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#6400AA]">Issue Certificate</button>
                </>
              )}
              {selectedStudent.status === "Pending Review" && (
                <button type="button" disabled className="w-full cursor-not-allowed rounded-lg bg-gray-400 px-4 py-2.5 text-xs font-semibold text-white" title="Complete all eligibility requirements first">Requirements Not Met</button>
              )}
              {selectedStudent.status === "Issued" && (
                <button type="button" disabled={busy || !selectedStudent.downloadAvailable} onClick={() => void downloadCertificatePdf(selectedStudent)} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#7600C9] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#6400AA]">
                  <Download size={14} /> Download Certificate
                </button>
              )}
              {selectedStudent.status === "Issued"
                && certificateDetail?.id === selectedStudent.id
                && certificateDetail.can_revoke && (
                  <button type="button"
                    disabled={busy}
                    onClick={() => {
                      setRevokeReason("");
                      setRevokeError("");
                      setRevokeOpen(true);
                    }}
                    className="mt-2 w-full rounded-lg border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50">
                    Revoke Certificate
                  </button>
              )}
              {selectedStudent.status === "Revoked" && (
                <button type="button" disabled className="w-full cursor-not-allowed rounded-lg bg-gray-400 px-4 py-2.5 text-xs font-semibold text-white">Certificate Revoked</button>
              )}
            </footer>
          </aside>
        </div>
      )}

      {generateOpen && (
        <Modal title="Generate Certificate" onClose={() => setGenerateOpen(false)}>
          <p className="text-xs leading-5 text-gray-500">Select a student who currently meets every certificate requirement. Issuance creates an official certificate after server validation. Showing eligible students on the current page.</p>
          <label className="relative mt-4 block">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={generateSearch} onChange={(event) => setGenerateSearch(event.target.value)} placeholder="Search eligible students..." className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100" />
          </label>
          <div className="mt-3 max-h-[45vh] space-y-2 overflow-y-auto">
            {generateCandidates.map((student) => (
              <button key={student.id} type="button" onClick={() => openStudent(student)} className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-3 text-left hover:border-violet-300 hover:bg-violet-50/50">
                <Avatar name={student.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-gray-900">{student.name}</span>
                  <span className="mt-0.5 block truncate text-[10px] text-gray-500">{student.course}</span>
                </span>
                <span className="text-[10px] font-medium text-violet-700">Review →</span>
              </button>
            ))}
            {generateCandidates.length === 0 && (
              <div className="rounded-lg bg-gray-50 px-4 py-8 text-center text-xs text-gray-500">No eligible students available. Try another page or certificate type.</div>
            )}
          </div>
        </Modal>
      )}

      {dialog?.kind === "issue" && (
        <Modal title="Issue Certificate" onClose={() => setDialog(null)}>
          {(() => {
            const student = students.find((item) => item.id === dialog.studentId);
            if (!student) return <p className="text-sm text-gray-600">This student record is no longer available.</p>;
            return (
              <>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-900">
                  <p className="font-semibold">{student.name} · {student.course}</p>
                  <p className="mt-1">The server will revalidate all completion requirements before issuing an official certificate.</p>
                </div>
                <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button type="button" onClick={() => setDialog(null)} className="rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                  <button type="button" disabled={busy} onClick={() => void issueCertificate(student.id)} className="rounded-lg bg-[#7600C9] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#6400AA]">{busy ? "Issuing..." : "Issue Official Certificate"}</button>
                </div>
              </>
            );
          })()}
        </Modal>
      )}

      {revokeOpen && selectedStudent && (
        <Modal title="Revoke Certificate"
          onClose={() => {
            if (!actionLock.current) setRevokeOpen(false);
          }}>
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-900">
            <p className="font-semibold">{selectedStudent.name}</p>
            <p>{selectedStudent.course}</p>
            <p className="mt-2">
              Revocation invalidates this credential and disables official PDF downloads.
              This action cannot be reversed from this dashboard.
            </p>
          </div>
          <label className="mt-4 block text-xs font-medium text-gray-700">
            Reason for revocation
            <textarea
              value={revokeReason}
              disabled={busy}
              maxLength={3000}
              rows={4}
              onChange={event => setRevokeReason(event.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-200 p-3 text-xs"
              placeholder="Enter the reason for revocation..."
            />
          </label>
          {revokeError && (
            <p role="alert" className="mt-2 text-xs text-rose-700">{revokeError}</p>
          )}
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" disabled={busy}
              onClick={() => setRevokeOpen(false)}
              className="rounded-lg border px-4 py-2 text-xs">
              Cancel
            </button>
            <button type="button"
              disabled={busy || !revokeReason.trim()}
              onClick={() => void revokeCertificate()}
              className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">
              {busy ? "Revoking..." : "Confirm Revocation"}
            </button>
          </div>
        </Modal>
      )}

      {previewStudent && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-gray-950/55 p-3 sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setPreviewId(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="certificate-preview-title" className="my-auto w-full max-w-4xl rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
            <header className="mb-4 flex items-center justify-between gap-3">
              <div><h2 id="certificate-preview-title" className="text-sm font-semibold text-gray-900">Certificate Preview</h2><p className="mt-1 text-[10px] text-gray-500">{previewStudent.status === "Issued"
                ? "Official server-generated certificate"
                : previewStudent.status === "Revoked"
                  ? "Revoked certificate"
                  : "Illustrative layout · not an official credential"}</p></div>
              <div className="flex items-center gap-2">
                <button type="button" disabled={busy || !previewStudent.downloadAvailable} onClick={() => void downloadCertificatePdf(previewStudent)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#7600C9] px-3 py-2 text-[10px] font-semibold text-white hover:bg-[#6400AA]"><Download size={13} /> Download PDF</button>
                <button type="button" aria-label="Close preview" onClick={() => setPreviewId(null)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50"><X size={15} /></button>
              </div>
            </header>
            {previewStudent.status === "Issued" ? (
              <div>
                {pdfLoading && (
                  <p className="p-8 text-center text-xs text-gray-500">
                    Loading official PDF...
                  </p>
                )}
                {pdfError && (
                  <p role="alert" className="p-4 text-xs text-rose-700">
                    {pdfError}
                  </p>
                )}
                {pdfUrl && (
                  <iframe
                    key={officialPreviewId}
                    title="Official certificate PDF"
                    src={pdfUrl}
                    className="h-[65vh] w-full rounded-lg border border-gray-200"
                  />
                )}
              </div>
            ) : previewStudent.status === "Revoked" ? (
              <p className="p-6 text-center text-xs text-rose-700">
                Official PDF access is disabled for revoked certificates.
              </p>
            ) : (
              <CertificateArtwork student={previewStudent} large />
            )}
          </section>
        </div>
      )}

      {toast && (
        <div role="status" className="fixed bottom-5 left-1/2 z-[100] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-start gap-2 rounded-lg bg-gray-900 px-4 py-3 text-xs text-white shadow-lg sm:left-auto sm:right-6 sm:translate-x-0">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" /><span>{toast}</span>
        </div>
      )}
    </div>
  );
}

function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-800 ${large ? "h-10 w-10 text-xs" : "h-8 w-8 text-[10px]"}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

function StatusBadge({ status }: { status: CertificateStatus }) {
  const styles: Record<CertificateStatus, string> = {
    Eligible: "bg-emerald-50 text-emerald-700",
    "Pending Review": "bg-amber-50 text-amber-800",
    Issued: "bg-violet-50 text-violet-700",
    Revoked: "bg-rose-50 text-rose-700",
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium ${styles[status]}`}><span className={`h-1.5 w-1.5 rounded-full ${status === "Eligible" ? "bg-emerald-500" : status === "Pending Review" ? "bg-amber-500" : status === "Issued" ? "bg-violet-500" : "bg-rose-500"}`} />{status}</span>;
}

function Progress({ value }: { value: number | null }) {
  if (value == null) return <span className="text-xs text-gray-400">—</span>;
  const color = value >= 100 ? "bg-emerald-500" : value >= 75 ? "bg-amber-400" : "bg-rose-400";
  return (
    <div className="flex min-w-[100px] items-center gap-2">
      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-gray-100"><div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(value, 100)}%` }} /></div>
      <span className={`text-[10px] font-medium ${value >= 100 ? "text-emerald-700" : "text-amber-700"}`}>{value}%</span>
    </div>
  );
}

function StateBanner({ student }: { student: CertificateStudent }) {
  if (student.status === "Eligible") {
    return <div className="flex items-center gap-3 rounded-xl bg-emerald-950 px-4 py-3 text-white"><span className="rounded-full bg-emerald-800 p-2"><CheckCircle2 size={17} /></span><span><span className="block text-xs font-semibold">Ready for Certification</span><span className="mt-0.5 block text-[10px] text-white/75">All recorded requirements met</span></span></div>;
  }
  if (student.status === "Pending Review") {
    return <div className="flex items-center gap-3 rounded-xl bg-amber-900 px-4 py-3 text-white"><span className="rounded-full bg-amber-800 p-2"><Clock3 size={17} /></span><span><span className="block text-xs font-semibold">Requirements Incomplete</span><span className="mt-0.5 block text-[10px] text-white/75">Review the eligibility checklist below</span></span></div>;
  }
  if (student.status === "Issued") {
    return <div className="flex items-center gap-3 rounded-xl bg-violet-800 px-4 py-3 text-white"><span className="rounded-full bg-white/15 p-2"><Award size={17} /></span><span className="min-w-0"><span className="block text-xs font-semibold">Official Certificate Issued</span><span className="mt-0.5 block truncate text-[10px] text-white/75">Ref: {student.certificateRef}</span></span></div>;
  }
  return <div className="flex items-center gap-3 rounded-xl bg-rose-800 px-4 py-3 text-white"><span className="rounded-full bg-white/15 p-2"><XCircle size={17} /></span><span><span className="block text-xs font-semibold">Certificate Revoked</span><span className="mt-0.5 block text-[10px] text-white/75">This certificate is no longer valid</span></span></div>;
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">{children}</h3>;
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0 rounded-lg border border-gray-200 bg-gray-50/70 p-2.5"><p className="text-[9px] text-gray-500">{label}</p><p className="mt-1 break-words text-[10px] font-medium text-gray-800">{value}</p></div>;
}

function MetricCard({ value, label }: { value: string; label: string }) {
  return <div className="rounded-lg border border-gray-200 bg-gray-50/70 px-2 py-2.5 text-center"><p className="text-sm font-semibold text-emerald-700">{value}</p><p className="mt-0.5 text-[9px] text-gray-500">{label}</p></div>;
}

function CertificateArtwork({ student, large = false }: { student: CertificateStudent; large?: boolean }) {
  const reference = student.certificateRef ?? `PREVIEW · ${student.id}`;
  return (
    <div className={`relative overflow-hidden rounded-xl border-2 border-violet-600 bg-[#fcfaff] shadow-sm ${large ? "p-5 sm:p-9" : "p-3 sm:p-4"}`}>
      <div className={`pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rotate-[-18deg] whitespace-nowrap border-2 border-rose-500/60 px-3 py-1.5 font-bold tracking-[0.2em] text-rose-500/70 ${large ? "text-xl sm:text-3xl" : "text-[10px] sm:text-xs"}`}>
        ILLUSTRATIVE PREVIEW
      </div>
      <div className="relative z-0">
        <div className="flex items-start justify-between gap-3">
          <img src={allnovaLogo} alt="Allnova by Phoenix" className={`${large ? "h-8 w-32 sm:h-10 sm:w-40" : "h-5 w-20 sm:h-6 sm:w-24"} object-contain object-left`} />
          <div className="text-right">
            <p className={`font-serif text-gray-500 ${large ? "text-sm" : "text-[8px] sm:text-[9px]"}`}>Certificate of Completion</p>
            <p className={`mt-1 font-mono text-violet-700 ${large ? "text-[10px]" : "text-[6px] sm:text-[7px]"}`}>{reference}</p>
          </div>
        </div>
        <div className={`mt-3 border-t border-violet-100 ${large ? "pt-8 sm:pt-10" : "pt-4 sm:pt-5"} text-center`}>
          <p className={`font-medium tracking-[0.2em] text-gray-400 ${large ? "text-xs" : "text-[6px] sm:text-[7px]"}`}>THIS CERTIFIES THAT</p>
          <h3 className={`mt-2 font-serif font-semibold text-gray-900 ${large ? "text-2xl sm:text-4xl" : "text-sm sm:text-lg"}`}>{student.name}</h3>
          <p className={`mt-1 text-gray-500 ${large ? "text-sm" : "text-[7px] sm:text-[8px]"}`}>Certificate layout preview for</p>
          <p className={`mt-1 font-semibold text-violet-700 ${large ? "text-lg sm:text-2xl" : "text-[9px] sm:text-xs"}`}>{student.course}</p>
        </div>
        <div className={`mt-4 grid grid-cols-[1fr_auto_1fr] items-end border-y border-violet-100 ${large ? "py-5 sm:mt-8" : "py-2.5 sm:mt-5"}`}>
          <div><p className={`text-gray-400 ${large ? "text-[10px]" : "text-[6px] sm:text-[7px]"}`}>Tutor</p><p className={`mt-1 font-medium text-gray-800 ${large ? "text-sm" : "text-[7px] sm:text-[8px]"}`}>{student.tutor}</p></div>
          <div className={`flex flex-col items-center justify-center rounded-lg border border-violet-300 text-violet-700 ${large ? "h-14 w-14 p-2" : "h-7 w-7 p-1"}`}>
            <ShieldCheck className={large ? "h-6 w-6" : "h-4 w-4"} />
            <span className={`${large ? "text-[7px]" : "text-[4px]"}`}>PREVIEW</span>
          </div>
          <div className="text-right"><p className={`text-gray-400 ${large ? "text-[10px]" : "text-[6px] sm:text-[7px]"}`}>Completed</p><p className={`mt-1 font-medium text-gray-800 ${large ? "text-sm" : "text-[7px] sm:text-[8px]"}`}>{dateLabel(student.completedAt)}</p></div>
        </div>
        <div className={`text-center ${large ? "pt-4" : "pt-2"}`}>
          <p className={`font-serif italic text-gray-600 ${large ? "text-base" : "text-[8px] sm:text-[9px]"}`}>Allnova Administration</p>
          <p className={`mt-1 tracking-[0.16em] text-gray-400 ${large ? "text-[9px]" : "text-[5px] sm:text-[6px]"}`}>ILLUSTRATIVE LAYOUT</p>
        </div>
      </div>
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-gray-950/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="certificate-modal-title" className="my-auto w-full max-w-lg rounded-xl border border-gray-100 bg-white p-5 shadow-2xl sm:p-6">
        <header className="mb-4 flex items-center justify-between gap-3">
          <h2 id="certificate-modal-title" className="text-base font-semibold text-gray-900">{title}</h2>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"><X size={17} /></button>
        </header>
        {children}
      </section>
    </div>
  );
}

export default CertificateManagement;
