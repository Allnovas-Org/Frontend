import { useEffect, useState } from "react";
import { adminCertificateApi as api } from "../services/adminLearningApi";

export type CertificateKind = "course" | "path";

export type CertificateStatistics = {
  total_certificates: number;
  certificates_issued: number;
  certificates_revoked: number;
  issued_this_month: number;
  eligible_students: number | null;
  pending_students: number | null;
  eligible_enrollments: number | null;
  pending_enrollments: number | null;
  candidate_enrollments: number;
  eligibility_counts_available: boolean;
  can_issue: boolean;
};

export type EligibilityRecord = {
  id: string;
  enrollment_id: string;
  student_id: string;
  student_name: string | null;
  student_email: string;
  kind: CertificateKind;
  title: string;
  enrolled_at: string;
  progress_percentage: number;
  eligible: boolean;
  status: "eligible" | "pending";
  requirements: Record<string, unknown>;
  blockers: string[];
  completion_evidence: Record<string, unknown> | null;
};

export type IssuedCertificate = {
  id: string;
  recipient_name: string;
  title: string;
  issuer_name: string;
  kind: CertificateKind;
  status: "issued" | "revoked";
  issued_at: string;
  verification_id: string;
  verification_url: string;
  download_available: boolean;
  student_id?: string;
  revoked_at?: string | null;
  revoked_by?: string | null;
  revocation_reason?: string;
  can_revoke?: boolean;
  completion_evidence?: Record<string, unknown>;
};

export type CertificateAuditEvent = {
  id: string;
  actor_id: string | null;
  action: string;
  previous_status: string;
  new_status: string;
  created_at: string;
};

export type CertificatePage<T> = {
  count: number;
  results: T[];
};

export const certificateError = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "Certificate request failed.";

export function useCertificateDashboard(
  tab: "Eligible Students" | "Issued Certificates",
  kind: CertificateKind,
  page: number,
  search: string,
  status: string,
  revision: number,
) {
  const [statistics, setStatistics] =
    useState<CertificateStatistics | null>(null);

  const [statisticsError, setStatisticsError] =
    useState("");

  const [eligibility, setEligibility] =
    useState<EligibilityRecord[]>([]);

  const [certificates, setCertificates] =
    useState<IssuedCertificate[]>([]);

  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setStatistics(null);
    setStatisticsError("");

    api.statistics(controller.signal)
      .then((result: CertificateStatistics) => {
        if (!controller.signal.aborted) {
          setStatistics(result);
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setStatisticsError(certificateError(error));
        }
      });

    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setCount(0);
    setEligibility([]);
    setCertificates([]);

    const request = tab === "Eligible Students"
      ? api.eligibility(
          page, kind, search, controller.signal, status
        )
      : api.list(
          page, search, status, kind,
          controller.signal
        );

    request
      .then(result => {
        if (controller.signal.aborted) return;

        setCount(result.count);

        if (tab === "Eligible Students") {
          setEligibility(result.results);
        } else {
          setCertificates(result.results);
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setError(certificateError(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [tab, kind, page, search, status, revision]);

  return {
    statistics,
    statisticsError,
    eligibility,
    certificates,
    count,
    loading,
    error,
  };
}
