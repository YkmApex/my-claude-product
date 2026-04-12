'use client';

import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
}

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export default function Dropzone({ onFileSelect }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const features = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      title: 'Add Text',
      description: 'Click anywhere to add custom text annotations',
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
      ),
      title: 'Free Drawing',
      description: 'Draw and sign with mouse or trackpad',
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
      ),
      title: 'Export & Download',
      description: 'Save your edited PDF instantly',
    },
  ];

  const validateFile = (file: File): string | null => {
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      return 'Please select a valid PDF file';
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File too large. Maximum size is 50MB`;
    }
    return null;
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    setError(null);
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
        const validationError = validateFile(file);

        if (validationError) {
          setError(validationError);
          return;
        }

        setSelectedFile(file);
        setIsSuccess(true);

        setTimeout(() => {
          onFileSelect(file);
        }, 800);
      }
    },
    [onFileSelect]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const validationError = validateFile(file);

      if (validationError) {
        setError(validationError);
        return;
      }

      setSelectedFile(file);
      setIsSuccess(true);

      setTimeout(() => {
        onFileSelect(file);
      }, 800);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-12 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl"
        >
          {/* Badge */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 400 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-apple-blue/10 text-apple-blue text-xs font-medium mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-apple-blue animate-pulse" />
            100% Free, No Upload Required
          </motion.div>

          {/* Headline */}
          <h1 className="text-4xl md:text-5xl font-semibold text-apple-gray-800 tracking-tight mb-4">
            Edit PDFs with
            <span className="bg-gradient-to-r from-apple-blue to-blue-500 bg-clip-text text-transparent"> Precision</span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg text-apple-gray-500 leading-relaxed mb-10">
            A beautifully crafted PDF editor that runs entirely in your browser.
            Your files never leave your Mac.
          </p>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex flex-wrap justify-center gap-4 mb-10"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/60 backdrop-blur-sm border border-apple-gray-200/50 shadow-sm"
            >
              <div className="text-apple-blue">{feature.icon}</div>
              <div className="text-left">
                <p className="text-xs font-semibold text-apple-gray-800">{feature.title}</p>
                <p className="text-xs text-apple-gray-400">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Dropzone */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.4, ease: [0.175, 0.885, 0.32, 1.275] }}
          className="w-full max-w-xl"
        >
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm text-center"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <label
            htmlFor="file-upload"
            className={cn(
              'relative flex flex-col items-center justify-center',
              'w-full h-72 rounded-3xl',
              'border-2 border-dashed transition-all duration-300 ease-out cursor-pointer',
              isSuccess
                ? 'border-green-400 bg-green-50/50'
                : isDragging || isHovering
                ? 'border-apple-blue bg-apple-blue/5 scale-[1.02]'
                : error
                ? 'border-red-300 bg-red-50/30 hover:border-red-400'
                : 'border-apple-gray-300 bg-white/40 backdrop-blur-xl hover:border-apple-blue hover:bg-white/60',
            )}
            onDragEnter={handleDragIn}
            onDragLeave={handleDragOut}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            <AnimatePresence mode="wait">
              {isSuccess ? (
                <motion.div
                  key="success"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 400, delay: 0.1 }}
                    className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4"
                  >
                    <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.div>
                  <p className="text-lg font-semibold text-green-600 mb-1">
                    {selectedFile?.name}
                  </p>
                  <p className="text-sm text-green-500">Loading editor...</p>
                </motion.div>
              ) : (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center"
                >
                  {/* Upload Icon */}
                  <motion.div
                    animate={{
                      y: isDragging || isHovering ? -8 : 0,
                      scale: isDragging || isHovering ? 1.1 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    className={cn(
                      'w-16 h-16 rounded-2xl mb-5',
                      'bg-gradient-to-br from-apple-blue/10 to-blue-500/10',
                      'flex items-center justify-center',
                      (isDragging || isHovering) && 'bg-gradient-to-br from-apple-blue/20 to-blue-500/20',
                    )}
                  >
                    <svg
                      className={cn(
                        'w-8 h-8 transition-colors duration-300',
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
                      >
                        <p className="text-lg font-semibold text-apple-blue mb-1">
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
                      >
                        <p className="text-lg font-semibold text-apple-gray-800 mb-1">
                          Drag & drop your PDF here
                        </p>
                        <p className="text-sm text-apple-gray-500 mb-4">
                          or click to browse
                        </p>
                        <span className="btn-apple text-sm py-2 px-6">
                          Choose File
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Supported Format */}
            {!isSuccess && (
              <p className="absolute bottom-5 text-xs text-apple-gray-400">
                Supports PDF files up to 50MB
              </p>
            )}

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

        {/* Privacy Note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 text-xs text-apple-gray-400 flex items-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Your files are processed locally. Nothing is uploaded to any server.
        </motion.p>
      </div>
    </div>
  );
}
