'use client';

import { motion } from 'framer-motion';

export default function Navbar() {
  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="glass-apple sticky top-0 z-50 border-b border-apple-gray-200/50"
    >
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-apple-blue to-blue-600 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <span className="text-lg font-semibold text-apple-gray-800">
            PDF Editor
          </span>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          <a
            href="#"
            className="text-sm text-apple-gray-500 hover:text-apple-gray-800 transition-colors"
          >
            Features
          </a>
          <a
            href="#"
            className="text-sm text-apple-gray-500 hover:text-apple-gray-800 transition-colors"
          >
            How to Use
          </a>
          <a
            href="#"
            className="text-sm text-apple-gray-500 hover:text-apple-gray-800 transition-colors"
          >
            About
          </a>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          <button className="btn-apple text-sm py-2 px-4">
            Get Started
          </button>
        </div>
      </div>
    </motion.nav>
  );
}
