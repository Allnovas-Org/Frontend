import { useFreelancerDateFormatter } from "../../../preferences/FreelancerPreferences";
import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MoreVertical, Archive, Pin, PinOff, CheckCheck, CircleAlert } from 'lucide-react';
import SecureAvatar from '../../../components/SecureAvatar';
import { useAuthStore } from '../../../store/useAuthStore';
import {
  getConversation, listMessages, sendMessage, markConversationRead,
  markConversationUnread, updateConversationPreferences,
  type MessagingMessage, type OutgoingAttachment,
} from '../../../services/messaging.service';
import ChatMessage from './components/ChatMessage';
import DateDivider from './components/DateDivider';
import MessageInput from './components/MessageInput';

interface ConversationViewProps {
  onToggleProfile: () => void;
}

const firstError = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(firstError).find(Boolean);
  if (value && typeof value === 'object') return Object.values(value).map(firstError).find(Boolean);
  return undefined;
};

const ConversationView: React.FC<ConversationViewProps> = ({ onToggleProfile }) => {
  const formatDate = useFreelancerDateFormatter();

  const { id = '' } = useParams<{ id: string }>();
  const currentUser = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  const loaded = useRef(false);
  const olderScroll = useRef<{ height: number; top: number } | null>(null);
  const userId = currentUser?.id;
  const enabled = Boolean(id && userId);

  const conversation = useQuery({
    queryKey: ['messaging', 'conversation', userId, id],
    queryFn: () => getConversation(id),
    enabled,
    retry: false,
    staleTime: 0,
  });
  const history = useInfiniteQuery({
    queryKey: ['messaging', 'messages', userId, id],
    queryFn: ({ pageParam, signal }) => listMessages(id, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.olderCursor ?? undefined,
    enabled,
    retry: false,
    staleTime: 0,
    refetchInterval: 10000,
    refetchIntervalInBackground: false,
  });

  const messages = useMemo(() => {
    const byId = new Map<string, MessagingMessage>();
    history.data?.pages.forEach((page) => page.messages.forEach((message) => byId.set(message.id, message)));
    return [...byId.values()].sort((a, b) =>
      a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id),
    );
  }, [history.data]);

  const newestIncoming = [...messages].reverse().find(
    (message) => message.sender_id !== userId,
  )?.id;
  const historyLoaded = Boolean(history.data);
  useEffect(() => {
    if (!historyLoaded || !enabled) return;
    let active = true;
    markConversationRead(id)
      .then(() => {
        if (active) void queryClient.invalidateQueries({ queryKey: ['messaging', 'conversations', userId] });
      })
      .catch(() => {
        if (active) setError('Could not mark this conversation as read.');
      });
    return () => { active = false; };
  }, [enabled, historyLoaded, newestIncoming, id, queryClient, userId]);

  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element || !history.data) return;
    if (olderScroll.current) {
      element.scrollTop = olderScroll.current.top + element.scrollHeight - olderScroll.current.height;
      olderScroll.current = null;
    } else if (!loaded.current || nearBottom.current) {
      element.scrollTop = element.scrollHeight;
    }
    loaded.current = true;
  }, [messages, history.data]);

  const refreshInbox = () => queryClient.invalidateQueries({
    queryKey: ['messaging', 'conversations', userId],
  });
  const send = async (body: string, attachments: OutgoingAttachment[], clientId: string, signal: AbortSignal, progress: (value: number) => void): Promise<boolean> => {
    setError('');
    try {
      const confirmed = await sendMessage(
        id, body, attachments, clientId, signal, progress,
      );

      if (signal.aborted) return false;

      queryClient.setQueryData<typeof history.data>(
        ['messaging', 'messages', userId, id],
        (previous) => {
          if (!previous?.pages.length) return previous;

          const exists = previous.pages.some((page) =>
            page.messages.some((message) => message.id === confirmed.id),
          );

          if (exists) return previous;

          return {
            ...previous,
            pages: previous.pages.map((page, index) =>
              index === 0
                ? { ...page, messages: [confirmed, ...page.messages] }
                : page,
            ),
          };
        },
      );
      nearBottom.current = true;
      // The server has accepted the message.
      // Refreshing secondary data must not block the composer.
      void Promise.allSettled([
        queryClient.invalidateQueries({ queryKey: ['messaging', 'messages', userId, id] }),
        ...(attachments.length > 0
          ? [queryClient.invalidateQueries({ queryKey: ['messaging', 'attachments', userId, id] })]
          : []),
        refreshInbox(),
      ]);
      return true;
    } catch (failure) {
      if (signal.aborted) return false;
      const details = failure as { message?: string; data?: unknown };
      const message = firstError(details.data) || details.message || 'Message could not be sent.';
      setError(`${signal.aborted ? 'Sending cancelled.' : message} The server may already have received this message. Retry without changing your draft to reuse its message ID.`);
      void history.refetch();
      void refreshInbox();
      return false;
    }
  };
  const loadOlder = async () => {
    const element = scrollRef.current;
    if (!element || !history.hasNextPage || history.isFetching) return;
    olderScroll.current = { height: element.scrollHeight, top: element.scrollTop };
    const result = await history.fetchNextPage();
    if (result.isFetchNextPageError) olderScroll.current = null;
  };
  const update = async (action: () => Promise<unknown>) => {
    if (updating) return;
    setUpdating(true);
    setError('');
    try {
      await action();
      await Promise.all([conversation.refetch(), refreshInbox()]);
      setOptionsOpen(false);
    } catch (failure) {
      setError((failure as { message?: string }).message || 'Could not update this conversation.');
    } finally {
      setUpdating(false);
    }
  };

  if (conversation.isPending || history.isPending) {
    return <ContentSkeleton variant="messages" label="Loading conversation..."/>;
  }
  if (conversation.isError || !conversation.data || (!history.data && history.isError)) {
    return <div role="alert" className="flex-1 flex flex-col gap-3 items-center justify-center bg-white text-sm text-red-600">
      Could not load this conversation.
      <button type="button" className="underline" onClick={() => { void conversation.refetch(); void history.refetch(); }}>Retry</button>
    </div>;
  }
  const item = conversation.data;
  const other = item.other_user;
  const name = [other.first_name, other.last_name].filter(Boolean).join(' ') || other.username;
  const prefix = location.pathname.startsWith('/clients/') ? '/clients/messages'
    : location.pathname.startsWith('/applicants/') ? '/applicants/messages' : '/messages';

  return (
    <div className="nova-chat-workspace flex-1 flex flex-col min-w-0 min-h-0 h-full">
      <div className="nova-chat-header shrink-0 flex items-center justify-between px-4 sm:px-6 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <button type="button" onClick={() => navigate(prefix)} className="nova-chat-back md:hidden" aria-label="Back to conversations">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button type="button" onClick={onToggleProfile} className="w-10 h-10 rounded-full overflow-hidden shrink-0" aria-label="Open conversation profile">
            <SecureAvatar name={name} endpoint={`/messages/conversations/${item.id}/avatar/`} size={40} />
          </button>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-900 truncate">{name}</h2>
            <p className="text-xs text-gray-500 truncate">{item.job_title || "Conversation details"}</p>
          </div>
        </div>
        <div className="relative">
          <button type="button" onClick={() => setOptionsOpen((open) => !open)} className="p-2 hover:bg-gray-100 rounded-lg" aria-label="Conversation options" aria-expanded={optionsOpen}>
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
          {optionsOpen && (
            <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1">
              <button type="button" disabled={updating} onClick={() => void update(() => updateConversationPreferences(id, { is_pinned: !item.is_pinned }))} className="w-full px-4 py-2 text-sm text-left flex items-center gap-2 hover:bg-gray-50">
                {item.is_pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                {item.is_pinned ? 'Unpin' : 'Pin'}
              </button>
              <button type="button" disabled={updating} onClick={() => void update(() => updateConversationPreferences(id, { is_archived: !item.is_archived }))} className="w-full px-4 py-2 text-sm text-left flex items-center gap-2 hover:bg-gray-50">
                <Archive className="w-4 h-4" /> {item.is_archived ? 'Unarchive' : 'Archive'}
              </button>
              <button type="button" disabled={updating} onClick={() => void update(() => markConversationRead(id))} className="w-full px-4 py-2 text-sm text-left flex items-center gap-2 hover:bg-gray-50">
                <CheckCheck className="w-4 h-4" /> Mark read
              </button>
              <button type="button" disabled={updating} onClick={() => void update(() => markConversationUnread(id))} className="w-full px-4 py-2 text-sm text-left flex items-center gap-2 hover:bg-gray-50">
                <CircleAlert className="w-4 h-4" /> Mark unread
              </button>
            </div>
          )}
        </div>
      </div>
      {error && <div role="alert" className="shrink-0 px-4 py-2 text-sm text-red-700">{error}</div>}
      {history.isRefetchError && <div role="alert" className="shrink-0 px-4 py-2 text-sm text-red-700">Could not refresh messages. <button type="button" className="underline" onClick={() => void history.refetch()}>Retry</button></div>}
      <div
        ref={scrollRef}
        onScroll={(event) => {
          const element = event.currentTarget;
          nearBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < 80;
        }}
        className="nova-chat-stream flex-1 min-h-0 overflow-y-auto p-4 sm:p-6"
      >
        {history.hasNextPage && (
          <button type="button" onClick={() => void loadOlder()} disabled={history.isFetching} className="block mx-auto mb-4 text-sm text-red-700">
            {history.isFetchingNextPage ? 'Loading...' : 'Load older messages'}
          </button>
        )}
        {messages.map((message, index) => {
          const date = new Date(message.created_at);
          const previous = messages[index - 1];
          return (
            <React.Fragment key={message.id}>
              {(!previous || formatDate(previous.created_at, {
                year: "numeric", month: "numeric", day: "numeric"
              }) !== formatDate(date, {
                year: "numeric", month: "numeric", day: "numeric"
              })) && (
                <DateDivider date={formatDate(date, { year: 'numeric', month: 'short', day: 'numeric' })} />
              )}
              <ChatMessage conversationId={id} attachments={message.attachments ?? []} text={message.body} timestamp={formatDate(date, { hour: 'numeric', minute: '2-digit' })} isSent={message.sender_id === userId} />
            </React.Fragment>
          );
        })}
      </div>
      <div className="nova-chat-composer"><MessageInput
          key={`${userId}:${id}`}
          onSend={send}
          confirmedIds={messages
            .filter((message) => message.sender_id === userId)
            .map((message) => message.client_message_id)
            .filter((value): value is string => Boolean(value))}
        /></div>
    </div>
  );
};

export default ConversationView;
