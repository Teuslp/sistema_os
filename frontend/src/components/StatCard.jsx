import React from 'react';

const StatCard = ({ title, value, bgColorClass = 'bg-blue-500' }) => {
  return (
    // O card principal
    <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
      {/* Título do card */}
      <h3 className="text-sm font-medium text-gray-500 truncate">
        {title}
      </h3>
      {/* Valor (o número) */}
      <p className="mt-1 text-4xl font-semibold text-gray-900">
        {value}
      </p>
    </div>
  );
};

export default StatCard;