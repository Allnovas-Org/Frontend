import React, { useLayoutEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Routes, Route, useParams } from 'react-router-dom';
import MessagesSidebar from './MessagesSidebar.tsx';
import MessagesEmpty from './MessagesEmpty.tsx';
import ConversationView from './ConversationView.tsx';
import ProfilePanel from './ProfilePanel.tsx';
import { listConversations } from '../../../services/messaging.service';
import { useAuthStore } from '../../../store/useAuthStore';

const MessagesContent: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const [showProfile, setShowProfile] = useState(false);
  const userId = useAuthStore((state) => state.user?.id);
  const [navbar, setNavbar] = useState({ bottom: 0, fixed: false });
  const inbox = useQuery({
    queryKey: ['messaging', 'conversations', userId, 'summary'],
    queryFn: () => listConversations('all'),
    enabled: Boolean(userId) && !id,
    staleTime: 0,
    retry: false,
  });

  useLayoutEffect(() => {
    const element = document.querySelector<HTMLElement>('[data-messaging-navbar]');
    if (!element) return;
    window.scrollTo(0, 0);
    const measure = () => setNavbar({
      bottom: Math.max(0, element.getBoundingClientRect().bottom),
      fixed: getComputedStyle(element).position === 'fixed',
    });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const toggleProfile = () => {
    setShowProfile(!showProfile);
  };

  const closeProfile = () => {
    setShowProfile(false);
  };

  return (
    <div
      className="relative flex min-h-0 bg-[#f8f7fb] overflow-hidden"
      style={{
        height: `calc(100dvh - ${navbar.bottom}px)`,
        marginTop: navbar.fixed ? navbar.bottom : undefined,
      }}
    >
      {/* Sidebar */}
      <div className={`${id ? 'hidden md:flex' : 'flex'} w-full md:w-auto min-h-0 shrink-0`}>
        <MessagesSidebar activeConversationId={id} />
      </div>

      {/* Main Content */}
      {id ? (
        <>
          <ConversationView key={id} onToggleProfile={toggleProfile} />
          
          {/* Profile Panel - Shows on all screen sizes when toggled */}
          {showProfile && (
            <>
              {/* Mobile/Tablet Overlay */}
              <div 
                className="absolute inset-0 bg-black/50 z-40 lg:hidden"
                onClick={closeProfile}
              />
              
              {/* Profile Panel */}
              <div className={`
                absolute lg:relative
                right-0 top-0
                h-full max-w-full
                z-50 lg:z-0
                ${showProfile ? 'block' : 'hidden lg:block'}
              `}>
                <ProfilePanel key={id} onClose={closeProfile} />
              </div>
            </>
          )}
        </>
      ) : (
        <div className="hidden md:flex flex-1 min-w-0">
          {inbox.isPending ? (
            <div className="flex-1 flex items-center justify-center bg-white text-gray-500" role="status">Loading conversations...</div>
          ) : inbox.isError ? (
            <div className="flex-1 flex items-center justify-center bg-white text-red-700" role="alert">Could not load conversations.</div>
          ) : (
            <MessagesEmpty hasConversations={inbox.data.count > 0} />
          )}
        </div>
      )}
    </div>
  );
};

const Messages: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<MessagesContent />} />
      <Route path="/:id" element={<MessagesContent />} />
    </Routes>
  );
};

export default Messages;
