import { AllnovaSignatureArrow as ArrowUpRight } from "../../../../../../shared/ui/AllnovaArrows";
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Star, BriefcaseBusiness } from "lucide-react";

interface WorkHistoryCardProps {
  id: string | number;
  title: string;
  category: string;
  status: 'Completed' | 'Active' | 'Offered' | 'Declined' | 'Cancelled' | 'Completion requested';
  price: string;
  client: string;
  rating: number | null;
  description: string;
  tools: string[];
  duration: string;
  completedDate: string;
  imageUrl?: string;
}

const WorkHistoryCard: React.FC<WorkHistoryCardProps> = ({
  id,
  title,
  category,
  status,
  price,
  client,
  rating,
  description,
  tools,
  duration,
  completedDate,
  imageUrl,
}) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/applicants/work-history/${id}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className="nova-work-card"
    >
      {/* Image */}
      <div className="nova-work-project-icon">
        {imageUrl ? (
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
          <BriefcaseBusiness size={32} strokeWidth={1.5} />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Header Row */}
        <div className="nova-work-card-heading">
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
              {category}
            </span>
            <span
              className={`px-3 py-1 text-xs font-medium rounded-full border ${
                status === 'Completed'
                  ? 'text-green-600 border-green-200 bg-green-50'
                  : status === 'Active'
                  ? 'text-blue-600 border-blue-200 bg-blue-50'
                  : 'text-amber-600 border-amber-200 bg-amber-50'
              }`}
            >
              {status}
            </span>
          </div>
          <div className="nova-work-price"><small>PROPOSED BUDGET</small><strong>{price.replace(/^Proposed: /, "")}</strong></div>
        </div>

        {/* Client & Rating */}
        <div className="flex flex-wrap items-center gap-4 mb-3">
          <div className="flex items-center gap-2">

            <span className="text-sm text-gray-600">{client}</span>
          </div>
          {rating !== null && <div className="flex items-center gap-1">
            {renderStars(rating)}
            <span className="text-sm text-amber-500 ml-1">{rating}/5</span>
          </div>}
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{description}</p>

        {/* Tools */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {tools.map((tool) => (
            <span
              key={tool}
              className="px-3 py-1.5 border border-gray-200 text-gray-700 text-xs font-medium rounded-full"
            >
              {tool}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="nova-work-card-footer">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Duration: {duration}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>Completed: {completedDate}</span>
          </div>
        </div>
        <div className="nova-work-view" aria-hidden="true">
          View project <ArrowUpRight size={17} />
        </div>
      </div>
    </div>
  );
};

export default WorkHistoryCard;
