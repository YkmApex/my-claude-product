'use client';

import { useCallback, useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Annotation } from '@/app/page';
import * as pdfjsLib from 'pdfjs-dist';

// Set up worker
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

interface PDFViewerProps {
  url: string;
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  activeTool: 'select' | 'text' | 'draw';
  selectedColor: string;
  selectedStroke: number;
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;
const SCALE_STEP = 0.25;

export default function PDFViewer({
  url,
  annotations,
  setAnnotations,
  activeTool,
  selectedColor,
  selectedStroke,
}: PDFViewerProps) {
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [pageInfo, setPageInfo] = useState<{ width: number; height: number } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawPoints, setDrawPoints] = useState<{ x: number; y: number }[]>([]);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [draggingTextId, setDraggingTextId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const pageCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  // Load PDF document
  useEffect(() => {
    setIsLoading(true);
    setLoadError(false);
    setNumPages(0);
    setCurrentPage(1);
    setPageInfo(null);
    pdfDocRef.current = null;

    let mounted = true;

    const loadPdf = async () => {
      try {
        const loadingTask = pdfjsLib.getDocument(url);
        const pdf = await loadingTask.promise;
        if (!mounted) return;

        pdfDocRef.current = pdf;
        setNumPages(pdf.numPages);
        setIsLoading(false);
      } catch (error) {
        if (!mounted) return;
        console.error('Error loading PDF:', error);
        setLoadError(true);
        setIsLoading(false);
      }
    };

    loadPdf();

    return () => {
      mounted = false;
      if (pdfDocRef.current) {
        pdfDocRef.current.destroy();
        pdfDocRef.current = null;
      }
    };
  }, [url]);

  // Render current page when document or page changes
  useEffect(() => {
    const pdf = pdfDocRef.current;
    if (!pdf || !pageCanvasRef.current) return;

    let cancelled = false;

    const renderPage = async () => {
      // Cancel any existing render task
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }

      try {
        const page = await pdf.getPage(currentPage);
        if (cancelled) return;

        const viewport = page.getViewport({ scale });
        setPageInfo({ width: viewport.width, height: viewport.height });

        const canvas = pageCanvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        // Cancel if needed
        if (cancelled) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };

        const renderTask = page.render(renderContext);
        renderTaskRef.current = renderTask;

        await renderTask.promise;
        renderTaskRef.current = null;
      } catch (error: any) {
        if (error?.name === 'RenderingCancelledException') {
          // Ignore cancelled renders
          return;
        }
        console.error('Error rendering page:', error);
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [currentPage, scale]);

  // Draw annotations on overlay canvas
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas || !pageInfo) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = pageInfo.width;
    canvas.height = pageInfo.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw existing annotations
    annotations.forEach((ann) => {
      if (ann.type === 'draw' && ann.points && ann.pageNumber === currentPage) {
        ctx.strokeStyle = ann.color || '#0071e3';
        ctx.lineWidth = ann.strokeWidth || 3;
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
    if (isDrawing && drawPoints.length > 1) {
      ctx.strokeStyle = selectedColor;
      ctx.lineWidth = selectedStroke;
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
  }, [annotations, currentPage, isDrawing, drawPoints, pageInfo, selectedColor, selectedStroke]);

  const handleDrawMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (activeTool !== 'draw' || !pageInfo) return;

      const canvas = pageCanvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setIsDrawing(true);
      setDrawPoints([{ x, y }]);
    },
    [activeTool, pageInfo]
  );

  const handleDrawMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDrawing || activeTool !== 'draw' || !pageInfo) return;

      const canvas = pageCanvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setDrawPoints((prev) => [...prev, { x, y }]);
    },
    [isDrawing, activeTool, pageInfo]
  );

  const handleDrawMouseUp = useCallback(() => {
    if (!isDrawing) return;

    if (drawPoints.length > 1) {
      const newAnnotation: Annotation = {
        id: `draw-${Date.now()}`,
        type: 'draw',
        x: 0,
        y: 0,
        points: drawPoints,
        color: selectedColor,
        strokeWidth: selectedStroke,
        pageNumber: currentPage,
      };
      setAnnotations((prev) => [...prev, newAnnotation]);
    }

    setIsDrawing(false);
    setDrawPoints([]);
  }, [isDrawing, drawPoints, currentPage, setAnnotations, selectedColor, selectedStroke]);

  const handlePageClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (activeTool !== 'text' || editingTextId || !pageInfo) return;

      const canvas = pageCanvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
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
    [activeTool, editingTextId, currentPage, setAnnotations, pageInfo]
  );

  const handleTextSubmit = useCallback(
    (id: string) => {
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
    },
    [textInput, setAnnotations]
  );

  const handleTextDragStart = useCallback(
    (e: React.MouseEvent, ann: Annotation) => {
      if (activeTool !== 'select') return;
      e.stopPropagation();

      const rect = e.currentTarget.getBoundingClientRect();
      setDraggingTextId(ann.id);
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    },
    [activeTool]
  );

  const handleTextDrag = useCallback(
    (e: React.MouseEvent) => {
      if (!draggingTextId || activeTool !== 'select' || !pageCanvasRef.current) return;

      const canvas = pageCanvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left - dragOffset.x;
      const y = e.clientY - rect.top - dragOffset.y;

      setAnnotations((prev) =>
        prev.map((ann) =>
          ann.id === draggingTextId ? { ...ann, x, y } : ann
        )
      );
    },
    [draggingTextId, activeTool, dragOffset, setAnnotations]
  );

  const handleTextDragEnd = useCallback(() => {
    setDraggingTextId(null);
  }, []);

  const handleZoom = useCallback((direction: 'in' | 'out' | 'fit') => {
    if (direction === 'fit') {
      setScale(1);
      return;
    }
    setScale((prev) => {
      const newScale = direction === 'in' ? prev + SCALE_STEP : prev - SCALE_STEP;
      return Math.min(MAX_SCALE, Math.max(MIN_SCALE, newScale));
    });
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* Top Control Bar */}
      <div className="sticky top-0 z-20 glass-apple border-b border-apple-gray-200/50 px-4 py-2">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          {/* Page Navigation */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center transition-all',
                'hover:bg-apple-gray-100 disabled:opacity-30'
              )}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-apple-gray-50">
              <input
                type="number"
                min={1}
                max={numPages || 1}
                value={currentPage}
                onChange={(e) => {
                  const page = parseInt(e.target.value);
                  if (page >= 1 && page <= numPages) {
                    setCurrentPage(page);
                  }
                }}
                className="w-10 text-center text-sm font-medium bg-transparent outline-none text-apple-gray-800"
              />
              <span className="text-sm text-apple-gray-400">/ {numPages || '-'}</span>
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
              disabled={currentPage === numPages || numPages === 0}
              className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center transition-all',
                'hover:bg-apple-gray-100 disabled:opacity-30'
              )}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => handleZoom('out')}
              disabled={scale <= MIN_SCALE}
              className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center transition-all',
                'hover:bg-apple-gray-100 disabled:opacity-30'
              )}
              title="Zoom Out"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
              </svg>
            </button>

            <button
              onClick={() => handleZoom('fit')}
              className="px-3 h-8 rounded-lg flex items-center justify-center text-xs font-medium bg-apple-gray-50 hover:bg-apple-gray-100 transition-colors"
            >
              {Math.round(scale * 100)}%
            </button>

            <button
              onClick={() => handleZoom('in')}
              disabled={scale >= MAX_SCALE}
              className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center transition-all',
                'hover:bg-apple-gray-100 disabled:opacity-30'
              )}
              title="Zoom In"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* PDF Content Area */}
      <div className="flex-1 overflow-auto py-8 px-4 flex justify-center" ref={containerRef}>
        <AnimatePresence mode="wait">
          {loadError ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-96"
            >
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <p className="text-lg font-semibold text-apple-gray-800 mb-2">Failed to load PDF</p>
              <p className="text-sm text-apple-gray-500">The file might be corrupted or not a valid PDF.</p>
            </motion.div>
          ) : isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-96"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                className="w-12 h-12 border-4 border-apple-gray-200 border-t-apple-blue rounded-full mb-4"
              />
              <p className="text-sm text-apple-gray-500">Loading PDF...</p>
            </motion.div>
          ) : pageInfo ? (
            <motion.div
              key={`page-${currentPage}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="relative shadow-apple-card rounded-xl overflow-hidden bg-white"
              style={{ width: pageInfo.width, height: pageInfo.height }}
              onClick={handlePageClick}
            >
              {/* PDF Page Canvas */}
              <canvas
                ref={pageCanvasRef}
                className="absolute top-0 left-0"
                style={{ width: pageInfo.width, height: pageInfo.height }}
              />

              {/* Drawing Canvas Overlay */}
              <canvas
                ref={drawCanvasRef}
                className={cn(
                  'absolute top-0 left-0',
                  activeTool === 'draw' ? 'cursor-crosshair' : 'pointer-events-none'
                )}
                style={{ width: pageInfo.width, height: pageInfo.height }}
                onMouseDown={handleDrawMouseDown}
                onMouseMove={handleDrawMouseMove}
                onMouseUp={handleDrawMouseUp}
                onMouseLeave={handleDrawMouseUp}
              />

              {/* Text Annotations */}
              {annotations
                .filter((ann) => ann.type === 'text' && ann.pageNumber === currentPage)
                .map((ann) => (
                  <div
                    key={ann.id}
                    className={cn(
                      'absolute',
                      editingTextId === ann.id ? 'z-50' : draggingTextId === ann.id ? 'z-50' : 'z-40'
                    )}
                    style={{
                      left: ann.x,
                      top: ann.y,
                      transform: 'translate(-50%, -50%)',
                    }}
                    onMouseDown={(e) => handleTextDragStart(e, ann)}
                    onMouseMove={handleTextDrag}
                    onMouseUp={handleTextDragEnd}
                    onMouseLeave={handleTextDragEnd}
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
                        className="px-3 py-1.5 bg-white/95 backdrop-blur-sm rounded-lg shadow-apple border border-apple-blue/40 text-sm text-apple-gray-800 outline-none min-w-[100px]"
                        placeholder="Type..."
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={cn(
                          'px-3 py-1.5 bg-white/95 backdrop-blur-sm rounded-lg shadow-apple border border-transparent',
                          'text-sm text-apple-gray-800 cursor-grab active:cursor-grabbing select-none',
                          'hover:border-apple-blue/30 hover:shadow-md',
                          activeTool === 'select' && 'cursor-grab active:cursor-grabbing'
                        )}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {ann.content}
                      </motion.div>
                    )}
                  </div>
                ))}
            </motion.div>
          ) : (
            <motion.div
              key="no-page"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center h-96 text-apple-gray-400"
            >
              <p>No page to display</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
