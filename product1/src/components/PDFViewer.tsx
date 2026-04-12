'use client';

import { useCallback, useRef, useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Annotation } from '@/app/page';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  url: string;
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  activeTool: 'select' | 'text' | 'draw';
}

export default function PDFViewer({
  url,
  annotations,
  setAnnotations,
  activeTool,
}: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageDimensions, setPageDimensions] = useState({ width: 0, height: 0 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawPoints, setDrawPoints] = useState<{ x: number; y: number }[]>([]);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');

  const pageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  // Handle canvas resize
  useEffect(() => {
    const updateDimensions = () => {
      if (pageRef.current) {
        const { offsetWidth, offsetHeight } = pageRef.current;
        setPageDimensions({ width: offsetWidth, height: offsetHeight });
      }
    };
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [numPages]);

  // Draw annotations on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw existing annotations
    annotations.forEach((ann) => {
      if (ann.type === 'draw' && ann.points && ann.pageNumber === currentPage) {
        ctx.strokeStyle = ann.color || '#0071e3';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ann.points.forEach((point, index) => {
          if (index === 0) {
            ctx.moveTo(point.x, point.y);
          } else {
            ctx.lineTo(point.x, point.y);
          }
        });
        ctx.stroke();
      }
    });

    // Draw current stroke
    if (isDrawing && drawPoints.length > 0) {
      ctx.strokeStyle = '#0071e3';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      drawPoints.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });
      ctx.stroke();
    }
  }, [annotations, currentPage, isDrawing, drawPoints]);

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (activeTool !== 'draw') return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setIsDrawing(true);
      setDrawPoints([{ x, y }]);
    },
    [activeTool]
  );

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDrawing || activeTool !== 'draw') return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setDrawPoints((prev) => [...prev, { x, y }]);
    },
    [isDrawing, activeTool]
  );

  const handleCanvasMouseUp = useCallback(() => {
    if (!isDrawing) return;

    if (drawPoints.length > 1) {
      const newAnnotation: Annotation = {
        id: `draw-${Date.now()}`,
        type: 'draw',
        x: 0,
        y: 0,
        points: drawPoints,
        color: '#0071e3',
        pageNumber: currentPage,
      };
      setAnnotations((prev) => [...prev, newAnnotation]);
    }

    setIsDrawing(false);
    setDrawPoints([]);
  }, [isDrawing, drawPoints, currentPage, setAnnotations]);

  const handlePageClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (activeTool !== 'text') return;

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const newAnnotation: Annotation = {
        id: `text-${Date.now()}`,
        type: 'text',
        x,
        y,
        content: '',
        pageNumber: currentPage,
      };

      setAnnotations((prev) => [...prev, newAnnotation]);
      setEditingTextId(newAnnotation.id);
      setTextInput('');
    },
    [activeTool, currentPage, setAnnotations]
  );

  const handleTextSubmit = (id: string) => {
    if (textInput.trim()) {
      setAnnotations((prev) =>
        prev.map((ann) =>
          ann.id === id ? { ...ann, content: textInput } : ann
        )
      );
    } else {
      setAnnotations((prev) => prev.filter((ann) => ann.id !== id));
    }
    setEditingTextId(null);
    setTextInput('');
  };

  return (
    <div className="flex flex-col items-center py-8 gap-6">
      {/* Page Navigation */}
      <div className="sticky top-4 z-10 glass-apple rounded-full px-4 py-2 flex items-center gap-4 shadow-apple">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center transition-all',
            'hover:bg-apple-gray-100 disabled:opacity-30 disabled:hover:bg-transparent'
          )}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-sm text-apple-gray-600 min-w-[80px] text-center">
          {currentPage} / {numPages}
        </span>
        <button
          onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
          disabled={currentPage === numPages}
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center transition-all',
            'hover:bg-apple-gray-100 disabled:opacity-30 disabled:hover:bg-transparent'
          )}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* PDF Document */}
      <Document
        file={url}
        onLoadSuccess={onDocumentLoadSuccess}
        loading={
          <div className="flex items-center justify-center h-96">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-10 h-10 border-3 border-apple-gray-200 border-t-apple-blue rounded-full"
            />
          </div>
        }
        className="shadow-apple-card rounded-2xl overflow-hidden"
      >
        <div className="relative inline-block">
          <div ref={pageRef} onClick={handlePageClick}>
            <Page
              pageNumber={currentPage}
              width={Math.min(800, typeof window !== 'undefined' ? window.innerWidth - 128 : 800)}
              renderTextLayer={true}
              renderAnnotationLayer={true}
            />
          </div>

          {/* Drawing Canvas Overlay */}
          <canvas
            ref={canvasRef}
            width={800}
            height={1100}
            className={cn(
              'absolute top-0 left-0 w-full h-full',
              activeTool === 'draw' ? 'cursor-crosshair' : 'pointer-events-none'
            )}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
          />

          {/* Text Annotations */}
          {annotations
            .filter((ann) => ann.type === 'text' && ann.pageNumber === currentPage)
            .map((ann) => (
              <div
                key={ann.id}
                className={cn(
                  'absolute',
                  editingTextId === ann.id ? 'z-50' : 'z-40'
                )}
                style={{
                  left: ann.x,
                  top: ann.y,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {editingTextId === ann.id ? (
                  <input
                    type="text"
                    autoFocus
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    onBlur={() => handleTextSubmit(ann.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleTextSubmit(ann.id);
                      if (e.key === 'Escape') {
                        setEditingTextId(null);
                        setTextInput('');
                      }
                    }}
                    className="px-3 py-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-apple border border-apple-blue/30 text-sm text-apple-gray-800 outline-none min-w-[120px]"
                    placeholder="Type here..."
                  />
                ) : (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={cn(
                      'px-3 py-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-apple',
                      'text-sm text-apple-gray-800 cursor-move border border-transparent',
                      'hover:border-apple-blue/30'
                    )}
                  >
                    {ann.content}
                  </motion.div>
                )}
              </div>
            ))}
        </div>
      </Document>

      {/* Scroll hint for multi-page */}
      {numPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="text-center"
        >
          <p className="text-xs text-apple-gray-400">
            Scroll down to see more pages. Use the controls above to navigate.
          </p>
        </motion.div>
      )}
    </div>
  );
}
