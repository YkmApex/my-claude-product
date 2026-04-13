'use client';

import { useState, useCallback, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Dropzone from '@/components/Dropzone';
import PDFViewer from '@/components/PDFViewer';
import Toolbar from '@/components/Toolbar';
import { exportPDFWithAnnotations, loadPDFFromFile } from '@/lib/pdfExporter';

const MAX_HISTORY = 50;

export default function Home() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [activeTool, setActiveTool] = useState<'select' | 'text' | 'draw'>('select');
  const [selectedColor, setSelectedColor] = useState('#0071e3');
  const [selectedStroke, setSelectedStroke] = useState(3);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Undo/Redo history
  const [history, setHistory] = useState<Annotation[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // Add to history when annotations change
  useEffect(() => {
    setHistory((prev) => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push([...annotations]);
      if (newHistory.length > MAX_HISTORY) {
        newHistory.shift();
        return newHistory;
      }
      return newHistory;
    });
    setHistoryIndex((prev) => Math.min(prev + 1, MAX_HISTORY - 1));
  }, [annotations]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setAnnotations(history[newIndex]);
    }
  }, [historyIndex, history]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setAnnotations(history[newIndex]);
    }
  }, [historyIndex, history]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  const handleFileSelect = (file: File) => {
    setPdfFile(file);
    setPdfUrl(URL.createObjectURL(file));
    setAnnotations([]);
    setHistory([[]]);
    setHistoryIndex(0);
    setExportStatus('idle');
  };

  const handleExport = useCallback(async () => {
    if (!pdfFile || annotations.length === 0) {
      return;
    }

    setIsExporting(true);
    setExportStatus('idle');

    try {
      // Load PDF as ArrayBuffer
      const pdfArrayBuffer = await loadPDFFromFile(pdfFile);

      // Generate filename
      const originalName = pdfFile.name.replace('.pdf', '');
      const filename = `${originalName}_edited.pdf`;

      // Export with annotations
      await exportPDFWithAnnotations(pdfArrayBuffer, annotations, filename);

      setExportStatus('success');

      // Reset status after 3 seconds
      setTimeout(() => {
        setExportStatus('idle');
      }, 3000);
    } catch (error) {
      console.error('Export failed:', error);
      setExportStatus('error');

      // Reset status after 3 seconds
      setTimeout(() => {
        setExportStatus('idle');
      }, 3000);
    } finally {
      setIsExporting(false);
    }
  }, [pdfFile, annotations]);

  const handleReset = () => {
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
    }
    setPdfFile(null);
    setPdfUrl(null);
    setAnnotations([]);
    setHistory([[]]);
    setHistoryIndex(0);
    setActiveTool('select');
    setExportStatus('idle');
  };

  return (
    <div className="min-h-screen flex flex-col bg-apple-gray-50">
      <Navbar />

      <main className="flex-1 flex flex-col">
        {!pdfFile ? (
          <Dropzone onFileSelect={handleFileSelect} />
        ) : (
          <div className="flex-1 flex flex-col relative">
            {/* Export Status Toast */}
            {exportStatus !== 'idle' && (
              <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100]">
                <div
                  className={`px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 ${
                    exportStatus === 'success'
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {exportStatus === 'success' ? (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-sm font-medium">PDF exported successfully!</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      <span className="text-sm font-medium">Export failed. Please try again.</span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* PDF Viewer Area */}
            <div className="flex-1 overflow-auto scrollbar-hide pb-20">
              <PDFViewer
                url={pdfUrl!}
                annotations={annotations}
                setAnnotations={setAnnotations}
                activeTool={activeTool}
                selectedColor={selectedColor}
                selectedStroke={selectedStroke}
              />
            </div>

            {/* Bottom Toolbar */}
            <Toolbar
              activeTool={activeTool}
              setActiveTool={setActiveTool}
              onExport={handleExport}
              onReset={handleReset}
              annotations={annotations}
              onUndo={handleUndo}
              onRedo={handleRedo}
              canUndo={canUndo}
              canRedo={canRedo}
              isExporting={isExporting}
            />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export interface Annotation {
  id: string;
  type: 'text' | 'draw';
  x: number;
  y: number;
  content?: string;
  points?: { x: number; y: number }[];
  color?: string;
  strokeWidth?: number;
  pageNumber: number;
}
