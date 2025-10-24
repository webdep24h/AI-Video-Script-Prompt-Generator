
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
          AI Video Script & Prompt Generator
        </h1>
        <p className="text-gray-400 mt-1">For Chống Thấm Quảng Bình</p>
      </div>
    </header>
  );
};

export default Header;
