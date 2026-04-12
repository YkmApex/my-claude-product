'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ToolbarProps {
  activeTool: 'select' | 'text' | 'draw';
  setActiveTool: (tool: 'select' | 'text' | 'draw') => void;
  onExport: () => void;
  onReset: () => void;
}

export default function Toolbar({
  activeTool,
  setActiveTool,
  onExport,
  onReset,
}: ToolbarProps) {
  const tools = [
    {
      id: 'select' as const,
      label: 'Select',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
          />
        </svg>
      ),
    },
    {
      id: 'text' as const,
      label: 'Add Text',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
      ),
    },
    {
      id: 'draw' as const,
      label: 'Draw',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
          />
        </svg>
      ),
    },
  ];

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
    >
      <div className="dock-toolbar">
        {/* Tool Buttons */}
        <div className="flex items-center gap-1">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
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

        {/* Divider */}
        <div className="w-px h-8 bg-apple-gray-200 mx-2" />

        {/* Action Buttons */}
        <button
          onClick={onReset}
          className="dock-item text-apple-gray-500 hover:text-apple-red-500"
          title="Start Over"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>

        <button
          onClick={onExport}
          className="btn-apple flex items-center gap-2 ml-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
            />
          </svg>
          Export PDF
        </button>
      </div>
    </motion.div>
  );
}
