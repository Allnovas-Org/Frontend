import { useFreelancerDateFormatter } from "../../../preferences/FreelancerPreferences";
import "./messaging-premium.css";
// src/pages/applicants/messages/MessagesSidebar.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Search, SlidersHorizontal, Edit, Pin, MessageSquare, MessagesSquare, Archive } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../../store/useAuthStore';
import TabNavigation from './components/TabNavigation';
import MessageItem from './components/MessageItem';
import {
  listConversations,
  type ConversationTab,
} from '../../../services/messaging.service';

interface MessagesSidebarProps {
  activeConversationId?: string;
}

const MessagesSidebar: React.FC<MessagesSidebarProps> = ({ activeConversationId }) => {
  const formatDate = useFreelancerDateFormatter();

  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'pinned' | 'archived'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const userId = useAuthStore((state) => state.user?.id);
  const filterRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const inbox = useInfiniteQuery({
    queryKey: ['messaging', 'conversations', userId, activeTab, searchQuery],
    queryFn: ({ pageParam }) => listConversations(activeTab, searchQuery, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => lastPage.next ? pages.length + 1 : undefined,
    enabled: Boolean(userId),
    retry: false,
    staleTime: 0,
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
  });
  const conversations = Array.from(
    new Map(inbox.data?.pages.flatMap((page) => page.results).map((item) => [item.id, item]) ?? []).values(),
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setShowFilterDropdown(false);
      }
    };

    if (showFilterDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showFilterDropdown]);

  const handleFilterSelect = (filter: ConversationTab) => {
    setActiveTab(filter);
    setShowFilterDropdown(false);
  };
  const handleTabChange = (tab: ConversationTab) => {
    setActiveTab(tab);
  };

  return (
    <div className="nova-inbox-sidebar w-full md:w-80 xl:w-96 shrink-0 flex flex-col h-full min-h-0">
      <div className="nova-inbox-heading px-5 pt-6 pb-3"><h1 className="text-2xl font-bold tracking-tight text-gray-900">Messages<span>.</span></h1><p className="mt-1 text-xs text-gray-500">Your professional conversations</p></div>
      {/* Tabs */}
      <div className="flex-shrink-0">
        <TabNavigation activeTab={activeTab} onTabChange={handleTabChange} />
      </div>

      {/* Search and Actions */}
      <div className="nova-inbox-search flex-shrink-0 p-4">
        <div className="flex items-center gap-2">
          {/* Search Input */}
          <div className="flex-1 relative min-w-0">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text" aria-label="Search conversations"
              placeholder="Search conversations"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          {/* Filter Button with Dropdown */}
          <div className="relative" ref={filterRef}>
            <button
              aria-label="Filter conversations" aria-expanded={showFilterDropdown} onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className="nova-inbox-action"
            >
              <SlidersHorizontal className="w-5 h-5 text-gray-600" />
            </button>

            {/* Filter Dropdown */}
            {showFilterDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <button
                  onClick={() => handleFilterSelect('all')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50 transition-colors ${
                    activeTab === 'all' ? 'bg-gray-50 text-[#650b83]' : 'text-gray-700'
                  }`}
                >
                  <MessagesSquare className="w-4 h-4" />
                  <span>All chats</span>
                </button>

                <button
                  onClick={() => handleFilterSelect('unread')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50 transition-colors ${
                    activeTab === 'unread' ? 'bg-gray-50 text-[#650b83]' : 'text-gray-700'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Unread</span>
                </button>

                <button
                  onClick={() => handleFilterSelect('pinned')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50 transition-colors ${
                    activeTab === 'pinned' ? 'bg-gray-50 text-[#650b83]' : 'text-gray-700'
                  }`}
                >
                  <Pin className="w-4 h-4" />
                  <span>Pinned</span>
                </button>

                <button
                  onClick={() => handleFilterSelect('archived')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50 transition-colors rounded-b-lg ${
                    activeTab === 'archived' ? 'bg-gray-50 text-[#650b83]' : 'text-gray-700'
                  }`}
                >
                  <Archive className="w-4 h-4" />
                  <span>Archived</span>
                </button>
              </div>
            )}
          </div>

          {/* Compose Button */}
          <button
            type="button"
            onClick={() => navigate(location.pathname.startsWith('/clients/') ? '/clients' : '/applicants')}
            className="nova-inbox-action"
            aria-label="Explore talent or jobs"
          >
            <Edit className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Messages List - Scrollable */}
      <div className="nova-inbox-list flex-1 min-h-0 overflow-y-auto px-3 py-3">
        {inbox.isPending && (
          <div className="p-8 text-center text-sm text-gray-500">Loading conversations...</div>
        )}
        {inbox.isError && (
          <div role="alert" className="p-8 text-center text-sm text-red-600">
            Could not load conversations. <button type="button" className="underline" onClick={() => void inbox.refetch()}>Retry</button>
          </div>
        )}
        {conversations.map((conversation) => {
          const other = conversation.other_user;
          const userName = [other.first_name, other.last_name].filter(Boolean).join(' ') || other.username;
          const date = new Date(conversation.latest_message?.created_at || conversation.updated_at);
          const timestamp = formatDate(date, {
            year: "numeric", month: "numeric", day: "numeric"
          }) === formatDate(new Date(), {
            year: "numeric", month: "numeric", day: "numeric"
          })
            ? formatDate(date, { hour: 'numeric', minute: '2-digit' })
            : formatDate(date, { year: "numeric", month: "numeric", day: "numeric" });
          return (
            <MessageItem
              key={conversation.id}
              id={conversation.id}
              avatar={other.profile_picture}
              userName={userName}
              lastMessage={conversation.latest_message?.body || (conversation.latest_message?.attachments?.length ? 'Attachment' : 'No messages yet')}
              timestamp={timestamp}
              unreadCount={conversation.unread_count}
              isActive={activeConversationId === conversation.id}
            />
          );
        })}
        {!inbox.isPending && !inbox.isError && conversations.length === 0 && (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <MessageSquare className="w-12 h-12 text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">
              {searchQuery ? 'No conversations found' : 'Conversations will appear here.'}
            </p>
          </div>
        )}
        {inbox.hasNextPage && (
          <button
            type="button"
            onClick={() => void inbox.fetchNextPage()}
            disabled={inbox.isFetching}
            className="w-full py-3 text-sm text-red-700 hover:bg-gray-50"
          >
            {inbox.isFetchingNextPage ? 'Loading...' : 'Load more'}
          </button>
        )}
      </div>
    </div>
  );
};

export default MessagesSidebar;
