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
  profilePhotoSrc = "/images/applicants/profile.png",
  showVerifiedBadge = true,
  profilePhotoAlt = "Profile",
  profilePhotoFallback,
  onPhotoChange,
  photoUploading = false,
}) => (
  <div className='w-full px-4 lg:px-8 pt-4'>
    <CoverPhoto key={userId} userId={userId} />
    <div className='flex flex-col md:flex-row gap-6 md:gap-8 px-4 md:px-5 -mt-12 relative pointer-events-none'>
      <div className='flex flex-col items-center w-full md:w-auto min-w-[8rem] mb-4 md:mb-0'>
        <div className='relative pointer-events-auto'>
          {profilePhotoSrc ? (
            <img
              src={profilePhotoSrc}
              alt={profilePhotoAlt}
              className='w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white bg-white object-cover shadow'
            />
          ) : (
            <span
              className='flex items-center justify-center w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white bg-white shadow text-gray-600 font-semibold'
              role='img'
              aria-label='Profile photo unavailable'
            >
              {profilePhotoFallback}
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
            <label className='absolute bottom-1 left-1 bg-white rounded-full p-2 shadow cursor-pointer'>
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
