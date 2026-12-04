import React from 'react';
import { MessageCircle, ArrowRight } from 'lucide-react';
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
    <div className="flex-1 flex items-center justify-center bg-[#f8f7fb] p-4 sm:p-8">
      <div className="text-center max-w-md p-8">
        {/* Icon */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 bg-purple-100 rounded-3xl flex items-center justify-center">
          <MessageCircle className="w-10 h-10 sm:w-12 sm:h-12 text-[#650b83]" strokeWidth={1.5} />
        </div>

        {/* Heading */}
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">
          {hasConversations ? 'Select a conversation' : 'Your conversations start here'}
        </h2>

        {/* Description */}
        <p className="text-sm sm:text-base text-gray-600 mb-8 leading-relaxed">
          {hasConversations
            ? 'Choose a conversation from your messages to start chatting.'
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
