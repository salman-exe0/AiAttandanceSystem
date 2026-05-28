import React from 'react';

const Skeleton = ({ className = "" }) => {
  return (
    <div className={`bg-gray-700/50 rounded-xl animate-pulse ${className}`}></div>
  );
};

export const SkeletonTable = ({ rows = 5, columns = 4 }) => {
  return (
    <div className="w-full space-y-4 p-4">
      <div className="flex space-x-4 border-b border-gray-700 pb-4">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex space-x-4 pt-2">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} className="h-4 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
};

export const SkeletonCard = () => {
  return (
    <div className="p-6 bg-[#161b22]/70 backdrop-blur-xl rounded-3xl border border-gray-700 w-full h-32 flex flex-col justify-between">
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
      <Skeleton className="h-8 w-1/2" />
    </div>
  );
};

export default Skeleton;
