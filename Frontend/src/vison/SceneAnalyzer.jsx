// Frontend/src/vison/SceneAnalyzer.jsx
import React, { useState } from 'react';
import { Sparkles, Brain, Cpu, MessageSquare, Loader2 } from 'lucide-react';
import { visionService } from '../services/visionService';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * SceneAnalyzer Component
 * Aggregates client-side predictions and contacts backend OpenAI system.
 */
export function SceneAnalyzer({ active, objects, faces, ocrText, onAiResponse }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState('');
  const [error, setError] = useState(null);

  // Compute a simple, real-time client-side scene summary
  const generateClientSummary = () => {
    if (objects.length === 0 && faces.length === 0) {
      return "The system is running real-time scanning. No objects identified in current focus.";
    }

    const summaries = [];
    
    // Group duplicate objects for better readability (e.g., "2 laptops, 1 mouse")
    const counts = {};
    objects.forEach(obj => {
      counts[obj.class] = (counts[obj.class] || 0) + 1;
    });

    const objectStrings = Object.entries(counts).map(([label, count]) => {
      return `${count} ${label}${count > 1 ? 's' : ''}`;
    });

    if (objectStrings.length > 0) {
      summaries.push(`I can see ${objectStrings.join(', ')}`);
    }

    if (faces.length > 0) {
      summaries.push(`detecting ${faces.length} face${faces.length > 1 ? 's' : ''} in live field`);
    }

    if (ocrText.trim()) {
      summaries.push(`and reading the text: "${ocrText.substring(0, 40)}${ocrText.length > 40 ? '...' : ''}"`);
    }

    return summaries.join(', ') + '.';
  };

  // Triggers OpenAI analysis of the camera stream
  const handleAnalyzeScene = async () => {
    setAnalyzing(true);
    setError(null);
    try {
      const summaryText = generateClientSummary();
      
      const payload = {
        objects: objects.map(o => o.class),
        facesCount: faces.length,
        ocrText: ocrText,
        sceneSummary: summaryText
      };

      const response = await visionService.analyzeScene(payload);
      
      if (response?.success && response?.data) {
        const reply = response.data.reply;
        setAnalysisResult(reply);
        
        // Pass response up to allow sound playback / dashboard logging
        if (onAiResponse) {
          onAiResponse(reply, response.data.creditsRemaining);
        }
      }
    } catch (err) {
      console.error('Failed to analyze scene:', err);
      setError(err?.message || 'Cognitive analysis service request failed');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="bg-[#0b1329]/60 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden flex flex-col h-full">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 blur-2xl rounded-full"></div>

      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
          <Brain size={18} />
        </div>
        <h3 className="font-bold text-white tracking-wide">Scene Understanding</h3>
      </div>

      <div className="flex-1 flex flex-col gap-4">
        {/* System Schema Panel */}
        <div className="rounded-2xl bg-slate-950/40 border border-white/5 p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 mb-1">
            <Cpu size={12} className="text-gray-500" />
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Client Inference Stream</span>
          </div>
          <p className="text-xs text-slate-300 font-semibold leading-relaxed">
            {generateClientSummary()}
          </p>
        </div>

        {/* AI Analysis Panel */}
        <div className="relative flex-1 min-h-[140px] rounded-2xl bg-slate-950/60 border border-white/5 p-4 overflow-y-auto">
          {analyzing ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Loader2 className="text-purple-400 animate-spin" size={28} />
              <span className="text-xs font-semibold text-purple-400 tracking-wider uppercase animate-pulse">
                Consulting OpenAI Models...
              </span>
            </div>
          ) : analysisResult ? (
            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-md">
                <Sparkles size={11} className="text-white" />
              </div>
              <p className="text-slate-200 text-sm leading-relaxed font-medium">
                {analysisResult}
              </p>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <MessageSquare className="text-slate-700 mb-2" size={32} />
              <p className="text-slate-500 text-xs font-medium max-w-[200px] leading-relaxed">
                Connect with the backend brain to generate highly intelligent synthesis reports of what is seen.
              </p>
            </div>
          )}
        </div>

        <button
          onClick={handleAnalyzeScene}
          disabled={!active || analyzing}
          className={`w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
            !active
              ? 'bg-white/5 border border-white/5 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white shadow-purple-500/10 cursor-pointer active:scale-[0.98]'
          }`}
        >
          {analyzing ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Synthesizing Scene...
            </>
          ) : (
            <>
              <Brain size={16} /> OpenAI Cognitive Analysis
            </>
          )}
        </button>

        {error && (
          <p className="text-red-400 text-[11px] font-semibold text-center mt-1">
            ⚠️ {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default SceneAnalyzer;
