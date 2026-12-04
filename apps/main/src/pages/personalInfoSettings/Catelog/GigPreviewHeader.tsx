import React from "react";
import Avatar from "./Avatar";
interface GigPreviewHeaderProps {
  seller: { gigTitle: string; name: string; avatarUrl: string };
}

const GigPreviewHeader = ({ seller }: GigPreviewHeaderProps) => {
  return (
    <header className=''>
      <div className='flex flex-col items-start mb-3'>
        <span className='text-3xl text-gray-darker font-semibold'>
          {seller.gigTitle}
        </span>
      </div>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <Avatar src={seller.avatarUrl} alt={seller.name} />
          <div className='flex items-center gap-2'>
            <p className='font-medium text-gray-900'>{seller.name}</p>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          <button
            aria-label='Add to favorites'
            disabled
            className='w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-100'
          >
            <span className='text-lg'>♡</span>
          </button>
          <button disabled className='px-5 py-2 rounded-full text-sm font-medium bg-primary text-white hover:bg-primary transition'>
            Hire now
          </button>
        </div>
      </div>
    </header>
  );
};

export default GigPreviewHeader;
