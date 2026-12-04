import React, { useMemo } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { X } from 'lucide-react';
import SecureAvatar from '../../../components/SecureAvatar';
import { useAuthStore } from '../../../store/useAuthStore';
import { getConversation, listMessages, listAttachments } from '../../../services/messaging.service';
import AttachmentItem from './components/AttachmentItem';

interface ProfilePanelProps {
  onClose: () => void;
}

const ProfilePanel: React.FC<ProfilePanelProps> = ({ onClose }) => {
  const { id = '' } = useParams<{ id: string }>();
  const userId = useAuthStore((state) => state.user?.id);
  const conversation = useQuery({
    queryKey: ['messaging', 'conversation', userId, id],
    queryFn: () => getConversation(id),
    enabled: Boolean(id && userId),
    retry: false,
  });
  const history = useInfiniteQuery({
    queryKey: ['messaging', 'shared-links', userId, id],
    queryFn: ({ pageParam, signal }) => listMessages(id, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.olderCursor ?? undefined,
    enabled: Boolean(id && userId),
    retry: false,
    staleTime: 0,
    refetchInterval: 10000,
    refetchIntervalInBackground: false,
  });
  const media = useInfiniteQuery({
    queryKey: ['messaging', 'attachments', userId, id],
    queryFn: ({ pageParam, signal }) => listAttachments(id, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => lastPage.next ? pages.length + 1 : undefined,
    enabled: Boolean(id && userId),
    retry: false,
    refetchInterval: 10000,
    refetchIntervalInBackground: false,
  });
  const attachments = media.data?.pages.flatMap((page) => page.results) ?? [];
  const links = useMemo(() => {
    const result = new Set<string>();
    for (const page of history.data?.pages ?? []) {
      for (const message of page.messages) {
        for (const match of message.body.matchAll(/https?:\/\/[^\s<>"']+/gi)) {
          const value = match[0].replace(/[.,!?;:)\]]+$/, '');
          try {
            const url = new URL(value);
            if (url.protocol === 'https:' || url.protocol === 'http:') result.add(url.href);
          } catch {
            // Invalid URLs in message text are not links.
          }
        }
      }
    }
    return [...result];
  }, [history.data]);

  const other = conversation.data?.other_user;
  const name = other
    ? [other.first_name, other.last_name].filter(Boolean).join(' ') || other.username
    : '';

  return (
    <aside className="w-80 max-w-[90vw] lg:w-96 bg-white border-l border-gray-200 overflow-y-auto h-full min-h-0" aria-label="Conversation profile">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="font-semibold text-gray-900">Conversation details</h2>
        <button type="button" onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg" aria-label="Close profile panel">
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>
      {conversation.isPending ? (
        <p role="status" className="p-6 text-sm text-gray-500">Loading profile...</p>
      ) : conversation.isError || !conversation.data ? (
        <p role="alert" className="p-6 text-sm text-red-700">Could not load profile. <button type="button" className="underline" onClick={() => void conversation.refetch()}>Retry</button></p>
      ) : (
        <>
          <div className="p-6 text-center border-b border-gray-200 bg-[#f8f7fb]">
            <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-4">
              <SecureAvatar name={name} endpoint={`/messages/conversations/${id}/avatar/`} size={96} />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">{name}</h2>
            {conversation.data.job_title && <p className="text-sm text-gray-500">{conversation.data.job_title}</p>}
          </div>
          {[
            { title: 'Shared photos and videos', kinds: ['image', 'video'] },
            { title: 'Shared files', kinds: ['file'] },
            { title: 'Voice notes and audio', kinds: ['audio'] },
          ].map((section) => {
            const items = attachments.filter((attachment) => section.kinds.includes(attachment.kind));
            return <section key={section.title} className="p-4 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">{section.title}</h3>
              {media.isPending ? <p className="text-sm text-gray-500">Loading...</p>
                : media.isError && !media.data ? <p role="alert" className="text-sm text-red-700">Could not load attachments. <button type="button" className="underline" onClick={() => void media.refetch()}>Retry</button></p>
                : items.length ? items.map((attachment) => <AttachmentItem key={attachment.id} conversationId={id} attachment={attachment} />)
                : <p className="text-sm text-gray-500">{media.hasNextPage ? 'None in loaded attachments.' : 'Nothing shared yet.'}</p>}
            </section>;
          })}
          {media.hasNextPage && <button type="button" disabled={media.isFetching} onClick={() => void media.fetchNextPage()} className="px-4 py-3 text-sm text-red-700">{media.isFetchingNextPage ? 'Loading...' : 'Load older attachments'}</button>}
          {media.isFetchNextPageError && <p role="alert" className="px-4 text-sm text-red-700">Could not load older attachments. Try again.</p>}
          <section className="p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Shared links</h3>
            {history.isError && !history.data ? (
              <p role="alert" className="text-sm text-red-700">Could not load shared links.</p>
            ) : links.length ? (
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link} className="text-sm break-all">
                    <a href={link} target="_blank" rel="noopener noreferrer" className="text-red-700 hover:underline">{link}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">{history.hasNextPage ? 'No links found in loaded messages.' : 'No shared links yet.'}</p>
            )}
            {history.hasNextPage && (
              <button type="button" disabled={history.isFetching} onClick={() => void history.fetchNextPage()} className="mt-3 text-sm text-red-700">
                {history.isFetchingNextPage ? 'Loading...' : 'Search older messages'}
              </button>
            )}
          </section>
        </>
      )}
    </aside>
  );
};

export default ProfilePanel;
