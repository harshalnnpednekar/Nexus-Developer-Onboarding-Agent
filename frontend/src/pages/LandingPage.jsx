import React from 'react';
import { motion } from 'framer-motion';

const LandingPage = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
      className="text-white p-10 h-screen flex flex-col justify-center items-center"
    >
      <h1 className="text-4xl font-bold mb-4">NexusOnboard Landing Page</h1>
      <p className="text-lg opacity-70">Landing Page Placeholder</p>
    </motion.div>
  );
};

export default LandingPage;
