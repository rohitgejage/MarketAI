// Frontend/src/vison/OCRReader.jsx
import React, { useState } from 'react';
import { Eye, Copy, Check, FileText, RefreshCw, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * OCRReader Component
 * Extracts text from snapshots of the webcam stream.
 */
export function OCRReader({ active, webcamRef, runOCR, ocrInProgress, extractedText, ocrError, setExtractedText }) {
  const [copied, setCopied] = useState(false);

  // Take current video frame and run character recognition
  const handleExtractText = async () => {
    if (!webcamRef.current) return;
    try {
      const screenshot = webcamRef.current.getScreenshot();
      if (screenshot) {
        await runOCR(screenshot);
      }
    } catch (err) {
      console.error('Failed to capture frame for OCR:', err);
    }
  };

  const copyToClipboard = () => {
    if (!extractedText) return;
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#0b1329]/60 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden flex flex-col h-full">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 blur-2xl rounded-full"></div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <FileText size={18} />
          </div>
          <h3 className="font-bold text-white tracking-wide">OCR Text Extraction</h3>
        </div>

        {extractedText && (
          <button
            onClick={copyToClipboard}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition duration-200"
            title="Copy to Clipboard"
          >
            {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
          </button>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-4">
        <div className="relative flex-1 min-h-[160px] rounded-2xl bg-slate-950/60 border border-white/5 p-4 overflow-y-auto">
          {ocrInProgress ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Loader2 className="text-cyan-400 animate-spin" size={28} />
              <span className="text-xs font-semibold text-cyan-400 tracking-wider uppercase animate-pulse">
                Parsing text context...
              </span>
            </div>
          ) : extractedText ? (
            <p className="text-slate-300 text-sm font-mono whitespace-pre-wrap leading-relaxed">
              {extractedText}
            </p>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <Eye className="text-slate-700 mb-2" size={32} />
              <p className="text-slate-500 text-xs font-medium max-w-[200px] leading-relaxed">
                Click extract text below to perform optical character recognition on items in front of your camera.
              </p>
            </div>
          )}
        </div>

        <button
          onClick={handleExtractText}
          disabled={!active || ocrInProgress}
          className={`w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
            !active
              ? 'bg-white/5 border border-white/5 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/10 cursor-pointer active:scale-[0.98]'
          }`}
        >
          {ocrInProgress ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Processing OCR...
            </>
          ) : (
            <>
              <RefreshCw size={16} /> Capture & Extract Text
            </>
          )}
        </button>

        {ocrError && (
          <p className="text-red-400 text-[11px] font-semibold text-center mt-1">
            ⚠️ {ocrError}
          </p>
        )}
      </div>
    </div>
  );
}

export default OCRReader;
