import React from 'react';
import type { MessagingAttachment } from '../../../../services/messaging.service';
import AttachmentItem from './AttachmentItem';

interface ChatMessageProps {
  text: string;
  timestamp: string;
  isSent: boolean;
  conversationId: string;
  attachments: MessagingAttachment[];
}

const ChatMessage: React.FC<ChatMessageProps> = ({ text, timestamp, isSent, conversationId, attachments }) => {
  return (
    <div className={`flex ${isSent ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[70%] sm:max-w-md ${isSent ? 'order-2' : 'order-1'}`}>
        <div
          className={`rounded-lg px-4 py-2 ${
            isSent
              ? 'bg-red-800 text-white rounded-tr-none'
              : 'bg-gray-100 text-gray-900 rounded-tl-none'
          }`}
        >
          {text && <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{text}</p>}
          {attachments.map((attachment) => <AttachmentItem key={attachment.id} conversationId={conversationId} attachment={attachment} />)}
        </div>
        <span className={`text-xs text-gray-500 mt-1 block ${isSent ? 'text-right' : 'text-left'}`}>
          {timestamp}
        </span>
      </div>
    </div>
  );
};

export default ChatMessage;