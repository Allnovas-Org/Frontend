import React from "react";

interface AvatarProps {
  src: string;
  alt: string;
}

const Avatar = ({ src, alt }: AvatarProps) => {
  return (
    <div className='relative w-12 h-12'>
      {src ? <img
        src={src}
        alt={alt}
        className='w-12 h-12 rounded-full object-cover'
      /> : <span className='w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center'>{alt.charAt(0).toUpperCase() || "?"}</span>}
    </div>
  );
};

export default Avatar;
