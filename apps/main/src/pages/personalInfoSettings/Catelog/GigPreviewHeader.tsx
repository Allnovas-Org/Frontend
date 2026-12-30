import React from "react";
import { UserRound } from "lucide-react";

interface GigPreviewHeaderProps {
  seller: {
    gigTitle: string;
    name: string;
    avatarUrl: string;
  };
}

const GigPreviewHeader = ({ seller }: GigPreviewHeaderProps) => {
  return (
    <header className="mb-6 pr-8">
      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[#650b83]">
        Professional service
      </p>

      <h1 className="mb-5 text-2xl font-semibold leading-relaxed sm:text-3xl">
        {seller.gigTitle || "Untitled service"}
      </h1>

      <div className="flex items-center gap-3">
        {seller.avatarUrl ? (
          <img src={seller.avatarUrl}
            alt={seller.name}
            className="h-11 w-11 rounded-full object-cover"/>
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-50 text-[#650b83]">
            <UserRound size={20}/>
          </span>
        )}

        <div>
          <p className="text-xs text-gray-500">Provided by</p>
          <p className="text-sm font-medium">{seller.name}</p>
        </div>
      </div>
    </header>
  );
};

export default GigPreviewHeader;
