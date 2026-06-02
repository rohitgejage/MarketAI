// Frontend/src/vison/VisionDashboard.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import CameraView from './CameraView';
import ObjectDetection from './ObjectDetection';
import FaceDetection from './FaceDetection';
import OCRReader from './OCRReader';
import SceneAnalyzer from './SceneAnalyzer';

import { useCamera } from '../hooks/useCamera';
import { useObjectDetection } from '../hooks/useObjectDetection';
import { useFaceDetection } from '../hooks/useFaceDetection';
import { useOCR } from '../hooks/useOCR';
import { useHandTracking } from '../hooks/useHandTracking';
import HandTracker from './HandTracker';

import { Eye, Shield, Users, Layers, Activity, Sparkles, Volume2, VolumeX, Mic, MicOff } from 'lucide-react';
import { visionService } from '../services/visionService';

export function VisionDashboard() {
  const { active, webcamRef, startCamera, stopCamera } = useCamera();
  const { detectObjects, loadingModel, modelError } = useObjectDetection();
  const { detectFaces, loadingFaceModels, faceError } = useFaceDetection();
  const { runOCR, ocrInProgress, extractedText, ocrError, setExtractedText } = useOCR();
  const { detectHands, loadingHands } = useHandTracking();
  const [detectedHands, setDetectedHands] = useState([]);

  const [detectedObjects, setDetectedObjects] = useState([]);
  const [detectedFaces, setDetectedFaces] = useState([]);
  const [aiResult, setAiResult] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // Voice Synthesis and Command Listening
  const [speechActive, setSpeechActive] = useState(true);
  const [voiceActive, setVoiceActive] = useState(false);
  const synthRef = useRef(window.speechSynthesis);
  const recogRef = useRef(null);

  // Play audio response using TTS
  const handleAiResponse = useCallback((replyText) => {
    if (!speechActive || !replyText) return;
    try {
      synthRef.current?.cancel(); // Cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance(replyText);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;

      const voices = synthRef.current?.getVoices() || [];
      const targetVoice = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en'))
        || voices.find(v => v.lang.startsWith('en'));

      if (targetVoice) {
        utterance.voice = targetVoice;
      }
      synthRef.current?.speak(utterance);
    } catch (err) {
      console.error('Speech synthesis failure:', err);
    }
  }, [speechActive]);

  // Client Summary helper
  const getClientSummary = useCallback(() => {
    if (detectedObjects.length === 0 && detectedFaces.length === 0) {
      return "No objects identified in current focus.";
    }
    const summaries = [];
    const counts = {};
    detectedObjects.forEach(obj => {
      counts[obj.class] = (counts[obj.class] || 0) + 1;
    });
    const objectStrings = Object.entries(counts).map(([label, count]) => {
      return `${count} ${label}${count > 1 ? 's' : ''}`;
    });
    if (objectStrings.length > 0) {
      summaries.push(`I can see ${objectStrings.join(', ')}`);
    }
    if (detectedFaces.length > 0) {
      summaries.push(`detecting ${detectedFaces.length} face${detectedFaces.length > 1 ? 's' : ''}`);
    }
    return summaries.join(', ') + '.';
  }, [detectedObjects, detectedFaces]);

  // Main Scene Analyzer Trigger
  const triggerSceneAnalysis = useCallback(async (currentOcr = '') => {
    setAiLoading(true);
    setApiError('');
    try {
      const summaryText = getClientSummary();
      const payload = {
        objects: detectedObjects.map(o => o.class),
        facesCount: detectedFaces.length,
        ocrText: currentOcr || extractedText,
        sceneSummary: summaryText
      };

      const response = await visionService.analyzeScene(payload);
      if (response?.success && response?.data) {
        const reply = response.data.reply;
        setAiResult(reply);
        handleAiResponse(reply);
      }
    } catch (err) {
      console.error('AI Analysis failed:', err);
      setApiError(err?.message || 'Cognitive analysis request failed');
    } finally {
      setAiLoading(false);
    }
  }, [detectedObjects, detectedFaces, extractedText, getClientSummary, handleAiResponse]);

  // Main OCR Trigger
  const triggerOCRText = useCallback(async () => {
    if (!webcamRef.current) return '';
    try {
      const screenshot = webcamRef.current.getScreenshot();
      if (screenshot) {
        const text = await runOCR(screenshot);
        return text || '';
      }
    } catch (err) {
      console.error('OCR snapshot failure:', err);
    }
    return '';
  }, [webcamRef, runOCR]);

  // ── Voice Assistant Command Listener ──────────────────────────────
  const handleVoiceCommand = useCallback(async (text) => {
    const lower = text.toLowerCase();

    if (lower.includes('start camera') || lower.includes('open camera')) {
      startCamera();
      handleAiResponse("Initializing camera cortex");
    }
    else if (lower.includes('stop camera') || lower.includes('close camera')) {
      stopCamera();
      handleAiResponse("Deactivating camera cortex");
    }
    else if (lower.includes('what do you see') || lower.includes('analyze scene') || lower.includes('analyze')) {
      handleAiResponse("Synthesizing visual field");
      await triggerSceneAnalysis();
    }
    else if (lower.includes('read the text') || lower.includes('read text')) {
      handleAiResponse("Scanning textual elements");
      const textFound = await triggerOCRText();
      if (textFound) {
        await triggerSceneAnalysis(textFound);
      } else {
        handleAiResponse("No text detected in snapshot");
      }
    }
    else if (lower.includes('count faces') || lower.includes('how many people')) {
      const count = detectedFaces.length;
      handleAiResponse(`I can see ${count} face${count !== 1 ? 's' : ''} in the focus.`);
    }
  }, [startCamera, stopCamera, handleAiResponse, triggerSceneAnalysis, triggerOCRText, detectedFaces]);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || !active) {
      if (recogRef.current) {
        recogRef.current.stop();
        recogRef.current = null;
      }
      setVoiceActive(false);
      return;
    }

    let r = recogRef.current;
    if (!r) {
      r = new SR();
      r.continuous = true;
      r.interimResults = false;
      r.lang = 'en-US';

      r.onresult = (e) => {
        const text = e.results[e.results.length - 1][0].transcript;
        console.log("Vision Voice Command Heard:", text);
        handleVoiceCommand(text);
      };

      r.onend = () => {
        // Automatically restart to keep voice channel active while camera is running
        if (recogRef.current) {
          try { recogRef.current.start(); } catch (_) { }
        }
      };

      try {
        r.start();
        recogRef.current = r;
        setVoiceActive(true);
      } catch (err) {
        console.error("Speech Recognition start error:", err);
      }
    }

    return () => {
      if (recogRef.current) {
        recogRef.current.stop();
        recogRef.current = null;
      }
      setVoiceActive(false);
    };
  }, [active, handleVoiceCommand]);

  // Turn off speech synthesis on unmount
  useEffect(() => {
    return () => {
      synthRef.current?.cancel();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#050914] text-white p-4 lg:p-8 font-sans overflow-x-hidden relative">

      {/* Absolute space-grade star and grid patterns */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370a_1px,transparent_1px),linear-gradient(to_bottom,#1f29370a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
      <div className="absolute top-[20%] left-[10%] w-[300px] h-[300px] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[10%] w-[350px] h-[350px] bg-purple-500/5 blur-[130px] rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto flex flex-col gap-6 relative z-10">

        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mb-3">
              <Sparkles size={12} className="animate-pulse" />
              <span className="text-[10px] font-extrabold uppercase tracking-widest">Cognitive Engine v1.2</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Vision AI Workspace
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Real-time deep learning client inference with conversational scene explanation.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Local Voice Channel Status Badge */}
            {active && (
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl border ${voiceActive
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}>
                {voiceActive ? <Mic size={14} className="animate-pulse" /> : <MicOff size={14} />}
                <span className="text-[10px] uppercase font-bold tracking-wider">
                  {voiceActive ? "Voice Channel Listening" : "Voice Offline"}
                </span>
              </div>
            )}

            {/* Audio Toggle Button */}
            <button
              onClick={() => {
                if (speechActive) synthRef.current?.cancel();
                setSpeechActive(!speechActive);
              }}
              className={`p-3 rounded-2xl border transition-all duration-300 flex items-center justify-center cursor-pointer ${speechActive
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 shadow-md shadow-cyan-500/5'
                : 'bg-white/5 border-white/10 text-gray-500'
                }`}
              title={speechActive ? "Speech Output Enabled" : "Speech Output Muted"}
            >
              {speechActive ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>

            {/* Core Activation Button */}
            <button
              onClick={active ? stopCamera : startCamera}
              className={`px-6 py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all duration-300 shadow-lg cursor-pointer active:scale-95 ${active
                ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-red-500/10 border border-red-500/30'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/10'
                }`}
            >
              {active ? "Stop Camera" : "Start Camera"}
            </button>
          </div>
        </div>

        {/* Live HUD Status Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-[#0b1329]/40 border border-white/5 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-green-500/10 text-green-400">
              ✋
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                Hands
              </span>
              <p className="text-sm font-extrabold text-white mt-0.5">
                {active ? detectedHands.length : 0} Detected
              </p>
            </div>
          </div>
          <div className="bg-[#0b1329]/40 border border-white/5 rounded-2xl p-4 flex items-center gap-4">
            <div className={`p-3 rounded-xl ${active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
              <Activity size={20} className={active ? 'animate-pulse' : ''} />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">System State</span>
              <p className="text-sm font-extrabold text-white mt-0.5">
                {active ? "CORTEX ONLINE" : "OFFLINE"}
              </p>
            </div>
          </div>

          <div className="bg-[#0b1329]/40 border border-white/5 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
              <Layers size={20} />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Objects Scanned</span>
              <p className="text-sm font-extrabold text-white mt-0.5">
                {active ? detectedObjects.length : 0} Items
              </p>
            </div>
          </div>

          <div className="bg-[#0b1329]/40 border border-white/5 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
              <Users size={20} />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Face Counts</span>
              <p className="text-sm font-extrabold text-white mt-0.5">
                {active ? detectedFaces.length : 0} Trackers
              </p>
            </div>
          </div>

          <div className="bg-[#0b1329]/40 border border-white/5 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-pink-500/10 text-pink-400">
              <Shield size={20} />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Privacy Engine</span>
              <p className="text-sm font-extrabold text-white mt-0.5">
                100% Secure
              </p>
            </div>
          </div>
        </div>

        {/* Main Interface Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

          {/* Main Camera Feed Panel */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="relative w-full rounded-3xl overflow-hidden shadow-2xl">
              <CameraView
                active={active}
                webcamRef={webcamRef}
                startCamera={startCamera}
                stopCamera={stopCamera}
              />

              {/* Target overlays */}
              <ObjectDetection
                active={active}
                webcamRef={webcamRef}
                detectObjects={detectObjects}
                onObjectsDetected={setDetectedObjects}
                loadingModel={loadingModel}
                modelError={modelError}
              />

              <FaceDetection
                active={active}
                webcamRef={webcamRef}
                detectFaces={detectFaces}
                onFacesDetected={setDetectedFaces}
                loadingFaceModels={loadingFaceModels}
                faceError={faceError}
              />
              <HandTracker
                active={active}
                webcamRef={webcamRef}
                detectHands={detectHands}
                onHandsDetected={setDetectedHands}
              />
            </div>

            {/* Quick Voice Hints Overlay */}
            {active && (
              <div className="bg-[#0b1329]/20 border border-white/5 rounded-2xl p-4 flex flex-wrap items-center gap-2 justify-center">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mr-2">Voice Shortcuts:</span>
                {['"What do you see?"', '"Read the text"', '"Count faces"', '"Stop camera"'].map((hint, i) => (
                  <span key={i} className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-gray-400 font-mono font-medium">
                    {hint}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* AI Cognition Side Panel */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="flex-1">
              <OCRReader
                active={active}
                webcamRef={webcamRef}
                runOCR={runOCR}
                ocrInProgress={ocrInProgress}
                extractedText={extractedText}
                ocrError={ocrError}
                setExtractedText={setExtractedText}
              />
            </div>

            <div className="flex-1">
              <SceneAnalyzer
                active={active}
                objects={detectedObjects}
                faces={detectedFaces}
                ocrText={extractedText}
                onAiResponse={handleAiResponse}
              />
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default VisionDashboard;
