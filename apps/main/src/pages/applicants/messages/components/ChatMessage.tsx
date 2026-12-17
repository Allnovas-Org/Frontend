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
    <div className={`nova-message-row flex ${isSent ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`min-w-0 max-w-[90%] sm:max-w-[75%] lg:max-w-lg ${isSent ? 'order-2' : 'order-1'}`}>
        <div
          className={`nova-message-bubble ${isSent ? "nova-sent" : "nova-received"} rounded-2xl px-4 py-3 shadow-sm ${
            isSent
              ? 'bg-[#650b83] text-white rounded-br-sm'
              : 'bg-white border border-gray-200 text-gray-900 rounded-bl-sm'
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
