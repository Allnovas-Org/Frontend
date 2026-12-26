import { PresenceIndicator } from '../../../shared/components/PresenceIndicator';
import { SmartImage } from '../../../shared/components/SmartImage';
import { Link, useLocation } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import type { Member } from '../../../shared/api/learningCommunity';

export function useCommunityBase() {
  const { pathname } = useLocation();
  return pathname.startsWith('/tutor/')
    ? '/tutor/community'
    : '/dashboard/community';
}

export function MemberAvatar({ member }: { member: Member }) {
  const initials = member.name.trim().split(/\s+/)
    .slice(0, 2).map(name => name[0]?.toUpperCase()).join('');

  const path = `/api/v1/learning/community/members/${encodeURIComponent(member.id)}/avatar/`;

  let src: string | undefined;

  try {
    const origin = new URL(
      import.meta.env.VITE_API_URL || 'https://backend.allnovas.com'
    );

    const validOrigin = origin.protocol === 'https:' ||
      (
        origin.protocol === 'http:' &&
        ['localhost', '127.0.0.1'].includes(origin.hostname)
      );

    if (validOrigin && member.avatar_path === path) {
      src = new URL(path, origin.origin).href;
    }
  } catch {
    src = undefined;
  }

  return (
    <span className="relative inline-flex shrink-0"><span className={`lc-avatar ${member.role}`}>
      <SmartImage
        src={src}
        alt={member.name}
        className="allnova-member-avatar"
        placeholder={initials || 'A'}
      />
    </span>
    <PresenceIndicator memberId={member.id} />
    </span>
  );
}

export function MemberLink({
  member,
  avatar = false,
}: {
  member: Member;
  avatar?: boolean;
}) {
  const base = useCommunityBase();

  return <Link
    className={avatar ? 'lcp-avatar-link' : 'lcp-member-link'}
    to={`${base}/member/${encodeURIComponent(member.id)}`}
    aria-label={`View ${member.name}'s profile`}
  >
    {avatar ? <MemberAvatar member={member} /> : <>
      {member.name}
      {member.verified && <BadgeCheck
        size={15}
        className="lcp-verified"
        aria-label="Verified tutor"
      />}
    </>}
  </Link>;
}
