'use client';

import { useState, useEffect } from 'react';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeLink, setActiveLink] = useState('features');
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setIsScrolled(latest > 20);
  });

  const navLinks = [
    { id: 'features', label: 'Features', href: '#features' },
    { id: 'how-to-use', label: 'How to Use', href: '#how-to-use' },
    { id: 'about', label: 'About', href: '#about' },
  ];

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.175, 0.885, 0.32, 1.275] }}
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
        isScrolled
          ? 'bg-white/80 backdrop-blur-2xl shadow-[0_1px_0_rgba(0,0,0,0.05)]'
          : 'bg-transparent'
      )}
    >
      <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
        {/* Logo */}
        <motion.a
          href="/"
          className="flex items-center gap-2.5 group"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-apple-blue to-blue-600 flex items-center justify-center shadow-lg shadow-apple-blue/20 group-hover:shadow-xl group-hover:shadow-apple-blue/30 transition-shadow">
            <svg
              className="w-4 h-4 text-white"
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
          <span className="text-base font-semibold text-apple-gray-800 tracking-tight">
            PDF Editor
          </span>
        </motion.a>

        {/* Navigation Links - Center */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <motion.a
              key={link.id}
              href={link.href}
              onClick={() => setActiveLink(link.id)}
              className={cn(
                'relative px-4 py-1.5 text-sm rounded-lg transition-colors',
                activeLink === link.id
                  ? 'text-apple-gray-800'
                  : 'text-apple-gray-500 hover:text-apple-gray-800'
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {activeLink === link.id && (
                <motion.span
                  layoutId="activeNav"
                  className="absolute inset-0 bg-apple-gray-100 rounded-lg"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{link.label}</span>
            </motion.a>
          ))}
        </div>

        {/* Right Side - Action */}
        <motion.button
          className="btn-apple text-sm h-8 px-4"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          Get Started
        </motion.button>
      </div>

      {/* Subtle bottom border on scroll */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-px bg-apple-gray-200/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: isScrolled ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
    </motion.nav>
  );
}
