import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import React from 'react';
import { MessageCircle } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';

interface MessagesEmptyProps {
  hasConversations?: boolean;
}

const MessagesEmpty: React.FC<MessagesEmptyProps> = ({ hasConversations = false }) => {
  const navigate = useNavigate();
  const isClient = useAuthStore((state) => state.user?.userType === 'Client');
  const destination = isClient ? '/clients' : '/applicants';
  return (
    <div className="nova-chat-empty flex-1 flex items-center justify-center min-w-0 p-4 sm:p-8">
      <div className="nova-chat-empty-content text-center max-w-md p-4 sm:p-8">
        {/* Icon */}
        <div className="nova-chat-art" aria-hidden="true">
          <div className="nova-chat-orbit" />
          <div className="nova-chat-orbit second" />
          <div className="nova-chat-bubble back">
            <MessageCircle size={54} strokeWidth={1.3} />
          </div>
          <div className="nova-chat-bubble front">
            <span /><span /><span />
          </div>
          <div className="nova-chat-sphere" />
          <div className="nova-chat-star">✦</div>
        </div>

        {/* Heading */}
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">
          {hasConversations ? 'Every conversation starts somewhere.' : 'Your conversations start here'}
        </h2>

        {/* Description */}
        <p className="text-sm sm:text-base text-gray-600 mb-8 leading-relaxed">
          {hasConversations
            ? 'Select a conversation to connect, collaborate and create.'
            : isClient
              ? 'Conversations with freelancers will appear here when available.'
              : 'Conversations with clients will appear here when available.'}
        </p>

        {/* CTA Button */}
        {!hasConversations && (
          <button
            type="button"
            onClick={() => navigate(destination)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#650b83] hover:bg-[#4c0863] text-white rounded-lg transition-colors"
          >
            <span className="text-sm font-medium">
              {isClient ? 'Explore talents' : 'Find jobs'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default MessagesEmpty;
