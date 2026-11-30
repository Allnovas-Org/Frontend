import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import SecureAvatar from '../../../../components/SecureAvatar';

interface MessageItemProps {
  id: string;
  avatar?: string | null;
  userName: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isActive?: boolean;
}

const MessageItem: React.FC<MessageItemProps> = ({
  id,
  avatar,
  userName,
  lastMessage,
  timestamp,
  unreadCount,
  isActive = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const messagesPrefix = location.pathname.startsWith('/clients/')
    ? '/clients/messages'
    : '/applicants/messages';

  const handleClick = () => {
    navigate(`${messagesPrefix}/${id}`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`w-full text-left flex items-center gap-3 p-4 cursor-pointer transition-colors ${
        isActive ? 'bg-gray-50' : 'hover:bg-gray-50'
      }`}
    >
      {/* Avatar */}
      <div className="w-12 h-12 flex-shrink-0">
        <SecureAvatar
          name={userName}
          endpoint={
            avatar
              ? `/messages/conversations/${id}/avatar/`
              : null
          }
          size={48}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-sm font-semibold text-gray-900 truncate">
            {userName}
          </h3>

          <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
            {timestamp}
          </span>
        </div>

        <p className="text-sm text-gray-600 truncate">
          {lastMessage}
        </p>
      </div>

      {/* Unread Badge */}
      {unreadCount > 0 && (
        <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-medium text-white">
            {unreadCount}
          </span>
        </div>
      )}
    </button>
  );
};

export default MessageItem;