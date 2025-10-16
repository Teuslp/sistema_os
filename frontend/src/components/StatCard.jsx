import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      className="p-6 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow text-gray-100"
    >
      <h3 className="text-sm font-medium text-gray-400">{title}</h3>
      <p className="mt-2 text-4xl font-bold text-gray-100">{value}</p>
    </motion.div>
  );
};

export default StatCard;
