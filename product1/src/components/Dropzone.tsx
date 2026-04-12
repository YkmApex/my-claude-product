'use client';

import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
}

export default function Dropzone({ onFileSelect }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (file.type === 'application/pdf') {
          onFileSelect(file);
        }
      }
    },
    [onFileSelect]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.175, 0.885, 0.32, 1.275] }}
        className="w-full max-w-2xl"
      >
        <label
          htmlFor="file-upload"
          className={cn(
            'relative flex flex-col items-center justify-center',
            'w-full h-96 rounded-3xl',
            'border-2 border-dashed border-apple-gray-300',
            'bg-white/40 backdrop-blur-xl',
            'transition-all duration-300 ease-out cursor-pointer',
            'hover:border-apple-blue hover:bg-white/60',
            (isDragging || isHovering) && 'border-apple-blue bg-white/60 scale-[1.02]',
          )}
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {/* Upload Icon */}
          <motion.div
            animate={{
              y: isDragging || isHovering ? -8 : 0,
              scale: isDragging || isHovering ? 1.1 : 1,
            }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className={cn(
              'w-20 h-20 rounded-2xl mb-6',
              'bg-gradient-to-br from-apple-blue/10 to-blue-500/10',
              'flex items-center justify-center',
              (isDragging || isHovering) && 'bg-gradient-to-br from-apple-blue/20 to-blue-500/20',
            )}
          >
            <svg
              className={cn(
                'w-10 h-10 transition-colors duration-300',
                isDragging || isHovering ? 'text-apple-blue' : 'text-apple-gray-400'
              )}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
          </motion.div>

          {/* Text Content */}
          <AnimatePresence mode="wait">
            {(isDragging || isHovering) ? (
              <motion.div
                key="dropping"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-center"
              >
                <p className="text-xl font-semibold text-apple-blue mb-2">
                  Drop your PDF here
                </p>
                <p className="text-sm text-apple-gray-500">
                  Release to start editing
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-center"
              >
                <p className="text-xl font-semibold text-apple-gray-800 mb-2">
                  Drag & drop your PDF here
                </p>
                <p className="text-sm text-apple-gray-500 mb-4">
                  or click to browse from your Mac
                </p>
                <span className="btn-apple text-sm py-2 px-6">
                  Choose File
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Supported Format */}
          <p className="absolute bottom-6 text-xs text-apple-gray-400">
            Supports PDF files up to 50MB
          </p>

          {/* Hidden File Input */}
          <input
            id="file-upload"
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={handleFileInput}
          />
        </label>
      </motion.div>
    </div>
  );
}
