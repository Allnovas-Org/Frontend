import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import React from "react";
import { BriefcaseBusiness, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import type { EngagementFilters } from "../../../services/engagements.service";

const WorkHistoryEmpty: React.FC<{
  filters: EngagementFilters;
  onChange: (filters: EngagementFilters) => void;
}> = ({ filters, onChange }) => {
  const filtered = Object.values(filters).some(Boolean);

  return (
    <div className="nova-work-empty">
      <div className="nova-work-empty-icon">
        <BriefcaseBusiness size={44} strokeWidth={1.4} />
      </div>
      <h2>{filtered
        ? "No work history matches your filters."
        : "Your journey starts here."}</h2>
      <p>{filtered
        ? "Try changing or resetting your filters."
        : "Your offers, active and completed engagements will appear here."}</p>
      {filtered ? (
        <button type="button" onClick={() => onChange({})}
          className="nova-work-done">
          <RotateCcw size={17} /> Reset filters
        </button>
      ) : (
        <Link to="/applicants" className="nova-work-done">
          Browse openings <ArrowRight size={17} />
        </Link>
      )}
    </div>
  );
};

export default WorkHistoryEmpty;
