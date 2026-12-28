import React from "react";
import { Pencil } from "lucide-react";

import CoverPhoto from "./CoverPhoto";

interface BannerSectionProps {
  userId?: string;
  profilePhotoSrc?: string | null;
  showVerifiedBadge?: boolean;
  profilePhotoAlt?: string;
  profilePhotoFallback?: string;
  onPhotoChange?: (file: File) => void;
  photoUploading?: boolean;
}

const BannerSection: React.FC<BannerSectionProps> = ({
  userId,
  profilePhotoSrc = null,
  showVerifiedBadge = false,
  profilePhotoAlt = "Profile",
  profilePhotoFallback,
  onPhotoChange,
  photoUploading = false,
}) => (
  <div className='nova-profile-banner'>
    <CoverPhoto key={userId} userId={userId} />
    <div className='nova-profile-avatar-row'>
      <div className='flex flex-col items-center w-full md:w-auto min-w-[8rem] mb-4 md:mb-0'>
        <div className='relative pointer-events-auto'>
          {profilePhotoSrc ? (
            <img
              src={profilePhotoSrc}
              alt={profilePhotoAlt}
              className='nova-profile-avatar object-cover'
            />
          ) : (
            <span
              className='nova-profile-avatar nova-profile-avatar-fallback'
              role='img'
              aria-label='Profile photo unavailable'
            >
              {profilePhotoFallback || "F"}
            </span>
          )}
          {showVerifiedBadge && (
            <span className='absolute bottom-2 right-2'>
              <img
                src='/images/applicants/verified.svg'
                alt='Verified'
                className='w-6 h-6 sm:w-7 sm:h-7'
              />
            </span>
          )}
          {onPhotoChange && (
            <label className='nova-profile-photo-edit'>
              <span className='sr-only'>Change profile photo</span>
              <Pencil className='w-4 h-4 text-gray-600' />
              <input
                type='file'
                accept='image/jpeg,image/png,image/gif'
                className='sr-only'
                disabled={photoUploading}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  if (file) onPhotoChange(file);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          )}
        </div>
      </div>
    </div>
  </div>
);

export default BannerSection;
