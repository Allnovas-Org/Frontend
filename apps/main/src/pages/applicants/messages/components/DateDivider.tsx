import React from 'react';

interface DateDividerProps {
  date: string;
}

const DateDivider: React.FC<DateDividerProps> = ({ date }) => {
  return (
    <div className="flex items-center justify-center my-6 gap-3">
      <div className="h-px flex-1 bg-gray-200" />
      <span className="px-4 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
        {date}
      </span>
      <div className="h-px flex-1 bg-gray-200" />
    </div>
  );
};

export default DateDivider;
