import React from 'react';

const StatCard = ({ title, value }) => {
  return (
    <div className="p-6 bg-[#181818] rounded-xl shadow-lg border border-[#2a2a2a]">
      <h3 className="text-sm font-medium text-gray-400 truncate">
        {title}
      </h3>
      <p className="mt-1 text-4xl font-semibold text-gray-100">
        {value}
      </p>
    </div>
  );
};

export default StatCard;