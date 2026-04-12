'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Dropzone from '@/components/Dropzone';
import PDFViewer from '@/components/PDFViewer';
import Toolbar from '@/components/Toolbar';

export default function Home() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [activeTool, setActiveTool] = useState<'select' | 'text' | 'draw'>('select');

  const handleFileSelect = (file: File) => {
    setPdfFile(file);
    setPdfUrl(URL.createObjectURL(file));
  };

  const handleExport = () => {
    // Export logic will be implemented in Step 6
    console.log('Exporting PDF with annotations:', annotations);
  };

  const handleReset = () => {
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
    }
    setPdfFile(null);
    setPdfUrl(null);
    setAnnotations([]);
    setActiveTool('select');
  };

  return (
    <div className="min-h-screen flex flex-col bg-apple-gray-50">
      <Navbar />

      <main className="flex-1 flex flex-col">
        {!pdfFile ? (
          <Dropzone onFileSelect={handleFileSelect} />
        ) : (
          <div className="flex-1 flex flex-col relative">
            {/* PDF Viewer Area */}
            <div className="flex-1 overflow-auto scrollbar-hide">
              <PDFViewer
                url={pdfUrl!}
                annotations={annotations}
                setAnnotations={setAnnotations}
                activeTool={activeTool}
              />
            </div>

            {/* Bottom Toolbar */}
            <Toolbar
              activeTool={activeTool}
              setActiveTool={setActiveTool}
              onExport={handleExport}
              onReset={handleReset}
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
  pageNumber: number;
}
