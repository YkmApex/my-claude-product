'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Annotation } from '@/app/page';

interface ToolbarProps {
  activeTool: 'select' | 'text' | 'draw';
  setActiveTool: (tool: 'select' | 'text' | 'draw') => void;
  onExport: () => void;
  onReset: () => void;
  annotations: Annotation[];
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isExporting?: boolean;
}

const COLORS = [
  { id: 'blue', value: '#0071e3', label: 'Blue' },
  { id: 'red', value: '#ff3b30', label: 'Red' },
  { id: 'green', value: '#34c759', label: 'Green' },
  { id: 'black', value: '#1d1d1f', label: 'Black' },
];

const STROKE_WIDTHS = [
  { id: 'thin', value: 1.5, label: 'Thin' },
  { id: 'medium', value: 3, label: 'Medium' },
  { id: 'thick', value: 5, label: 'Thick' },
];

export default function Toolbar({
  activeTool,
  setActiveTool,
  onExport,
  onReset,
  annotations,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  isExporting = false,
}: ToolbarProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showStrokePicker, setShowStrokePicker] = useState(false);
  const [selectedColor, setSelectedColor] = useState('#0071e3');
  const [selectedStroke, setSelectedStroke] = useState(3);
  const [showTools, setShowTools] = useState(false);

  const tools = [
    {
      id: 'select' as const,
      label: 'Select & Move',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
        </svg>
      ),
    },
    {
      id: 'text' as const,
      label: 'Add Text',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
    },
    {
      id: 'draw' as const,
      label: 'Draw & Sign',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
      ),
    },
  ];

  const annotationCount = annotations.length;

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
    >
      <div className="dock-toolbar">
        {/* Undo / Redo */}
        <div className="flex items-center gap-1">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={cn(
              'dock-item',
              canUndo ? 'text-apple-gray-600 hover:text-apple-blue' : 'text-apple-gray-300 cursor-not-allowed'
            )}
            title="Undo (⌘Z)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={cn(
              'dock-item',
              canRedo ? 'text-apple-gray-600 hover:text-apple-blue' : 'text-apple-gray-300 cursor-not-allowed'
            )}
            title="Redo (⌘⇧Z)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
            </svg>
          </button>
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-apple-gray-200 mx-1" />

        {/* Tool Buttons */}
        <div className="flex items-center gap-1">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => {
                setActiveTool(tool.id);
                setShowTools(false);
              }}
              className={cn(
                'dock-item relative group',
                activeTool === tool.id && 'bg-apple-blue/10 text-apple-blue'
              )}
              title={tool.label}
            >
              {activeTool === tool.id && (
                <motion.div
                  layoutId="activeTool"
                  className="absolute inset-0 bg-apple-blue/10 rounded-xl"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <div className="relative z-10">{tool.icon}</div>

              {/* Tooltip */}
              <div className="absolute bottom-full mb-2 px-2 py-1 bg-apple-gray-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                {tool.label}
              </div>
            </button>
          ))}
        </div>

        {/* Draw Options - Only show when draw tool is active */}
        <AnimatePresence>
          {activeTool === 'draw' && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="flex items-center gap-1 overflow-hidden"
            >
              {/* Color Picker */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowColorPicker(!showColorPicker);
                    setShowStrokePicker(false);
                  }}
                  className="dock-item"
                  title="Pen Color"
                >
                  <div className="relative">
                    <div
                      className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: selectedColor }}
                    />
                  </div>
                </button>

                <AnimatePresence>
                  {showColorPicker && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 p-2 bg-white rounded-xl shadow-lg border border-apple-gray-200/50"
                    >
                      <div className="flex gap-1.5">
                        {COLORS.map((color) => (
                          <button
                            key={color.id}
                            onClick={() => {
                              setSelectedColor(color.value);
                              setShowColorPicker(false);
                            }}
                            className={cn(
                              'w-6 h-6 rounded-full transition-transform hover:scale-110',
                              selectedColor === color.value && 'ring-2 ring-offset-2 ring-apple-blue'
                            )}
                            style={{ backgroundColor: color.value }}
                            title={color.label}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Stroke Width */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowStrokePicker(!showStrokePicker);
                    setShowColorPicker(false);
                  }}
                  className="dock-item"
                  title="Stroke Width"
                >
                  <div className="flex items-center justify-center">
                    <div
                      className="rounded-full bg-current"
                      style={{
                        width: Math.max(4, selectedStroke * 1.5),
                        height: Math.max(4, selectedStroke * 1.5),
                      }}
                    />
                  </div>
                </button>

                <AnimatePresence>
                  {showStrokePicker && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 p-2 bg-white rounded-xl shadow-lg border border-apple-gray-200/50"
                    >
                      <div className="flex gap-2">
                        {STROKE_WIDTHS.map((stroke) => (
                          <button
                            key={stroke.id}
                            onClick={() => {
                              setSelectedStroke(stroke.value);
                              setShowStrokePicker(false);
                            }}
                            className={cn(
                              'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
                              selectedStroke === stroke.value ? 'bg-apple-blue/10' : 'hover:bg-apple-gray-100'
                            )}
                            title={stroke.label}
                          >
                            <div
                              className="rounded-full bg-apple-gray-600"
                              style={{ width: stroke.value * 2, height: stroke.value * 2 }}
                            />
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Divider */}
        <div className="w-px h-8 bg-apple-gray-200 mx-1" />

        {/* Annotation Count */}
        <div className="px-2 text-xs text-apple-gray-400">
          {annotationCount > 0 && `${annotationCount} annotation${annotationCount > 1 ? 's' : ''}`}
        </div>

        {/* Reset Button */}
        <button
          onClick={onReset}
          className="dock-item text-apple-gray-500 hover:text-apple-red-500"
          title="Start Over"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        {/* Export Button */}
        <button
          onClick={onExport}
          disabled={isExporting || annotations.length === 0}
          className={cn(
            'btn-apple flex items-center gap-2 ml-1 h-10 px-4',
            (isExporting || annotations.length === 0) && 'opacity-50 cursor-not-allowed'
          )}
        >
          {isExporting ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
              />
              <span>Exporting...</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Export
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

export { COLORS, STROKE_WIDTHS };
