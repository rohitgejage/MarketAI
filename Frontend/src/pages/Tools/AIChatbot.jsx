import { useState, useRef, useEffect, useContext } from 'react';
import API from '../../utils/api';
import { AuthContext } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  Send,
  Bot,
  User as UserIcon,
  Sparkles,
  Trash2,
  Copy,
  CheckCircle2,
  ArrowLeft,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Plus,
  Check,
  Calendar,
  Compass,
  ListTodo,
  AlertTriangle,
  Play,
  Clock,
  Radio,
  Brain,
  Video,
  X,
  Phone,
  PhoneOff,
  ShieldAlert,
  Info
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AIChatbot = () => {
  const { user, login } = useContext(AuthContext);

  // State variables
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Hello! I am PulseAI. How can I help you today?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [assistantState, setAssistantState] = useState('idle'); // idle, listening, thinking, speaking
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [continuousListening, setContinuousListening] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [memories, setMemories] = useState([]);

  // UI Tabs (tasks vs memories)
  const [activeTab, setActiveTab] = useState('tasks'); // tasks, memory

  // Speech Settings
  const [detectedLanguage, setDetectedLanguage] = useState('en');
  const [inputLanguage, setInputLanguage] = useState('en-US');
  // Task input state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskType, setNewTaskType] = useState('task');

  // Geolocation
  const [coords, setCoords] = useState(null);

  // Modals / Overlays
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [callingPerson, setCallingPerson] = useState('');
  const [securityModal, setSecurityModal] = useState({ show: false, title: '', message: '', action: null });

  // Refs
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const isSpeechActiveRef = useRef(false);
  const hasGreetedRef = useRef(false);
  const forceDirectSpeakRef = useRef(false);
  const isManuallyStoppedRef = useRef(false);
  const continuousListeningRef = useRef(continuousListening);
  const assistantStateRef = useRef(assistantState);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  //  HERE
  useEffect(() => {
    window.speechSynthesis.getVoices();

    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }, []);

  // Request user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude
          });
        },
        (err) => console.log("Location access denied/unavailable:", err.message)
      );
    }

    // Fetch initial task list & memories
    fetchTasks();
    fetchMemories();
  }, []);

  // Handle automatic greeting & listening activation on first page interaction
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (hasGreetedRef.current) return;
      hasGreetedRef.current = true;

      // Speak welcome message
      const welcomeMsg = 'Hi! I am PulseAI. How can I help you today?';
      speakResponse(welcomeMsg, 'en');

      // Automatically start the recognition if it exists and isn't active
      if (recognitionRef.current && !isSpeechActiveRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.log("Speech recognition start failed on interaction:", e.message);
        }
      }

      // Cleanup event listeners
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, []);

  // Sync refs to avoid stale closures in event handlers
  useEffect(() => {
    continuousListeningRef.current = continuousListening;
  }, [continuousListening]);

  useEffect(() => {
    assistantStateRef.current = assistantState;
  }, [assistantState]);

  // Canvas visualizer loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resize();
    window.addEventListener('resize', resize);

    let phase = 0;
    const render = () => {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      let color = 'rgba(59, 130, 246, 0.15)'; // Ambient blue
      let lines = 3;
      let speed = 0.04;
      let amplitude = 12;
      let frequency = 0.015;

      if (assistantState === 'listening') {
        color = 'rgba(34, 211, 238, 0.4)'; // Cyber cyan
        amplitude = 30;
        speed = 0.1;
        frequency = 0.025;
        lines = 5;
      } else if (assistantState === 'thinking') {
        color = 'rgba(168, 85, 247, 0.3)'; // Matrix purple
        amplitude = 6;
        speed = 0.03;
        frequency = 0.008;
        lines = 2;

        // Rotating radar ring in middle
        ctx.beginPath();
        ctx.arc(width / 2, centerY - 20, 75, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.1)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(width / 2, centerY - 20, 75, phase, phase + Math.PI / 2);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.6)';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(width / 2, centerY - 20, 60, -phase * 1.5, -phase * 1.5 + Math.PI);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (assistantState === 'speaking') {
        color = 'rgba(236, 72, 153, 0.4)'; // Speaking pink
        amplitude = 22;
        speed = 0.08;
        frequency = 0.018;
        lines = 4;
      }

      // Draw sine waves
      for (let l = 0; l < lines; l++) {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = l === 0 ? 2.5 : 1;

        const waveAmp = amplitude * (1 - l * 0.18) * (0.85 + Math.sin(phase * 0.4) * 0.15);
        const waveFreq = frequency * (1 + l * 0.08);

        for (let x = 0; x < width; x++) {
          const edgeFactor = Math.sin((x / width) * Math.PI); // taper wave at boundaries
          const y = (centerY - 20) + Math.sin(x * waveFreq + phase + l * Math.PI / 3) * waveAmp * edgeFactor;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      phase += speed;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [assistantState]);

  // Fetch initial lists from backend
  const fetchTasks = async () => {
    try {
      const { data } = await API.get('/jarvis/tasks');
      if (data?.tasks) {
        setTasks(data.tasks);
      }
    } catch (error) {
      console.error("Failed to load tasks:", error);
    }
  };

  const fetchMemories = async () => {
    try {
      const { data } = await API.get('/jarvis/memories');
      if (data?.memories) {
        setMemories(data.memories);
      }
    } catch (error) {
      console.error("Failed to load memories:", error);
    }
  };

  // Synthesize a cool futuristic chime sound (Web Audio API)
  const playWakeSound = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.12); // A5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (err) {
      console.error(err);
    }
  };

  // Text-To-Speech response


  const speakResponse = (text, replyLang = 'en') => {

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) { }
    }

    if (!speechEnabled) return;


    window.speechSynthesis.cancel(); // Stop current speech

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();

    // Auto-detect Hindi, Marathi or Hinglish script
    const hasHindiScript = /[\u0900-\u097F]/.test(text);
    let selectedVoice = null;

    if (hasHindiScript || replyLang === 'hi') {
      selectedVoice = voices.find(v => v.lang.includes("hi-IN") || v.lang.includes("hi"));
    } else if (replyLang === 'mr') {
      selectedVoice = voices.find(v => v.lang.includes("mr-IN") || v.lang.includes("mr"));
    } else if (replyLang === 'hinglish') {
      selectedVoice = voices.find(v => v.lang.includes("en-IN")) || voices.find(v => v.lang.includes("hi-IN"));
    }
    if (!selectedVoice) {
      selectedVoice =
        voices.find(v => v.name.includes("Google UK English Female")) ||
        voices.find(v => v.name.includes("Google US English")) ||
        voices.find(v => v.lang === "en-US") ||
        voices.find(v => v.lang === "en-IN");
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.rate = 0.95;
    utterance.pitch = 1.1;
    utterance.volume = 1;

    setAssistantState('speaking');

    utterance.onend = () => {
      setAssistantState('idle');

      if (
        continuousListeningRef.current &&
        recognitionRef.current &&
        !isSpeechActiveRef.current
      ) {
        try {
          recognitionRef.current.start();
        } catch (e) { }
      }
    };

    utterance.onerror = () => {
      setAssistantState('idle');
    };

    window.speechSynthesis.speak(utterance);
  };

  // Safe Camera trigger (shows camera scanner overlay inside application)
  const openCameraFeed = async () => {
    setIsCameraOpen(true);
    setTimeout(async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
          cameraStreamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        }
      } catch (err) {
        console.error("Camera access failed:", err);
        alert("Unable to open camera feed. Verify permissions.");
        setIsCameraOpen(false);
      }
    }, 300);
  };

  const closeCameraFeed = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  // Client-side intent executors
  const executeClientAction = (intent, parameters, replyText, language) => {
    if (intent === 'open_website' && parameters?.url) {
      if (parameters.websiteName?.toLowerCase() === 'camera') {
        speakResponse(replyText || "Opening camera scanner stream.", language);
        openCameraFeed();
      } else {
        speakResponse(replyText || `Opening ${parameters.websiteName || 'website'}`, language);
        setTimeout(() => {
          if (parameters?.url) {
            window.open(parameters.url, '_blank');
          } else {
            console.error("URL missing");
          }
        }, 1000);
      }
    }

    else if (intent === 'play_song' && parameters?.songName) {
      speakResponse(replyText || `Searching and playing ${parameters.songName} on YouTube`, language);
      const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(parameters.songName)}`;
      setTimeout(() => {
        window.open(ytUrl, '_blank');
      }, 1000);
    }

    else if (intent === 'call_person' && parameters?.personName) {
      speakResponse(replyText || `Calling ${parameters.personName} now.`, language);
      setCallingPerson(parameters.personName);
      setIsCalling(true);
      setTimeout(() => {
        window.open(`tel:${encodeURIComponent(parameters.personName)}`, '_self');
      }, 1500);
    }

    else {
      // General conversational reply
      speakResponse(replyText, language);
    }
  };

  // Submit commands to Jarvis API
  const sendCommandToJarvis = async (messageText) => {
    const command = messageText.toLowerCase();

    if (command.includes("open youtube")) {
      window.open("https://youtube.com", "_blank");
      return;
    }

    // if (command.includes("open google")) {
    //   window.open("https://google.com", "_blank");
    //   return;
    // }

    // if (command.includes("open instagram")) {
    //   window.open("https://instagram.com", "_blank");
    //   return;
    // }

    // if (command.includes("open whatsapp")) {
    //   window.open("https://web.whatsapp.com", "_blank");
    //   return;
    // }

    if (!messageText.trim() || loading) return;

    setLoading(true);
    setAssistantState('thinking');

    // Add user message to UI
    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      // Build conversation context
      const chatHistory = messages
        .filter(m => m.id !== 'welcome')
        .slice(-6)
        .map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          text: m.text
        }));

      const { data } = await API.post('/jarvis/process', {
        prompt: messageText,
        chatHistory,
        latitude: coords?.lat,
        longitude: coords?.lon
      });

      if (data?.success) {
        const jarvisResult = data.data;

        // Add AI reply to UI
        const aiMsg = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: jarvisResult.reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiMsg]);

        // Sync tasks list
        if (jarvisResult.tasks) {
          setTasks(jarvisResult.tasks);
        }

        // Sync memories list
        if (jarvisResult.memories) {
          setMemories(jarvisResult.memories);
        }

        // Update user credits
        if (jarvisResult.creditsRemaining !== undefined && user) {
          login({ ...user, credits: jarvisResult.creditsRemaining }, localStorage.getItem('token'));
        }

        // Execute action (speech, camera trigger, calls, redirects)
        executeClientAction(jarvisResult.intent, jarvisResult.parameters, jarvisResult.reply, jarvisResult.language);
      }
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.error || error.response?.data?.message || "PulseAi cognitive core encountered an error.";
      const aiErrorMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: errMsg,
        isError: true,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiErrorMsg]);
      speakResponse("Cognitive systems Offline. Please verify connections.", 'en');
    } finally {
      setLoading(false);
      if (assistantState === 'thinking') {
        setAssistantState('idle');
      }
    }
  };

  // Keyboard Submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const commandText = input.trim();
    setInput('');
    sendCommandToJarvis(commandText);
  };

  // Speech Recognition setup (run once on mount or when language changes)
  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) return;

    const rec = new SpeechRecognitionAPI();
    rec.continuous = true;
    rec.interimResults = true; // Enable intermediate real-time transcript typing/writing!
    rec.lang = 'en-US';
    rec.onstart = () => {
      isSpeechActiveRef.current = true;
      setAssistantState('listening');
    };

    rec.onerror = (e) => {
      if (e.error === 'aborted') return; // Ignore harmless manual aborts
      console.error("Speech Recognition Error:", e.error);
      if (e.error === 'no-speech') {
        setAssistantState('idle');
      }
    };

    rec.onend = () => {
      isSpeechActiveRef.current = false;
      setAssistantState('idle');

      // Restart if continuous wake listening mode is active AND not manually stopped
      if (continuousListeningRef.current && !isManuallyStoppedRef.current && !window.speechSynthesis.speaking) {
        try {
          rec.start();
        } catch (err) {
          // ignore
        }
      }
    };

    rec.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentSpeechText = (finalTranscript || interimTranscript).trim();
      console.log("Speech recognized:", currentSpeechText);

      // ALWAYS update the input text field so the user sees exactly what is being written/spoken!
      if (currentSpeechText) {
        setInput(currentSpeechText);
      }

      // If it is a final result, process the action
      if (finalTranscript.trim()) {
        const spokenSentence = finalTranscript.trim();
        const lowerResult = spokenSentence.toLowerCase();

        // 1. Direct manual speak mode (if triggered by clicking the mic)
        if (forceDirectSpeakRef.current) {
          playWakeSound();
          setInput(''); // clear input before sending
          forceDirectSpeakRef.current = false;
          sendCommandToJarvis(spokenSentence);
          rec.stop();
        }
        // 2. Hands-free Wake Word continuous listening
        else if (continuousListeningRef.current) {
          const wakeWords = [
            "pulseai",
            "pulse ai",
            "hey pulseai",
            "hey pulse ai",
            "jarvis",
            "hey jarvis"
          ];

          const isWakeWord = wakeWords.some(word =>
            lowerResult.includes(word)
          );

          if (isWakeWord) {
            playWakeSound();

            let cleanPrompt = spokenSentence
              .replace(/hey pulseai/gi, "")
              .replace(/pulseai/gi, "")
              .replace(/hey pulse ai/gi, "")
              .replace(/pulse ai/gi, "")
              .replace(/hey jarvis/gi, "")
              .replace(/jarvis/gi, "")
              .trim();

            if (cleanPrompt) {
              setInput(''); // clear input before sending
              sendCommandToJarvis(cleanPrompt);
            } else {
              setAssistantState('listening');
              speakResponse("Yes Boss, I am listening.", "en");
            }
          } else if (assistantStateRef.current === 'listening') {
            // If they already said wake word and we are in active listening state
            setInput('');
            sendCommandToJarvis(spokenSentence);
          }
        }
      }
    };

    recognitionRef.current = rec;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [inputLanguage]);

  // Voice Trigger Toggle (Handles manual mic clicks)
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.");
      return;
    }

    if (isSpeechActiveRef.current) {
      isManuallyStoppedRef.current = true;
      forceDirectSpeakRef.current = false;
      recognitionRef.current.stop();
      setAssistantState('idle');
    } else {
      isManuallyStoppedRef.current = false;
      forceDirectSpeakRef.current = true; // Force direct speaking (no wake word needed) for this click session!
      window.speechSynthesis.cancel(); // Stop talking
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Safe Deletion confirmation check
  const triggerSafeDelete = (type, id, displayName) => {
    const executeDelete = async () => {
      try {
        if (type === 'task') {
          const { data } = await API.delete(`/jarvis/tasks/${id}`);
          if (data?.success) {
            setTasks(prev => prev.filter(t => t._id !== id));
          }
        } else if (type === 'memory') {
          const { data } = await API.delete(`/jarvis/memories/${id}`);
          if (data?.success) {
            setMemories(prev => prev.filter(m => m._id !== id));
          }
        } else if (type === 'logs') {
          setMessages([
            {
              id: 'welcome',
              sender: 'ai',
              text: 'Hello! I am PulseAi. System logs cleared.',
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
        }
        setSecurityModal({ show: false, title: '', message: '', action: null });
      } catch (err) {
        console.error(err);
      }
    };

    setSecurityModal({
      show: true,
      title: "Confirm Dangerous Action",
      message: `PulseAi safety protocol requires verification. Are you sure you want to delete/clear "${displayName}"? This is irreversible.`,
      action: executeDelete
    });
  };

  // Manual Task add
  const handleAddManualTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const { data } = await API.post('/jarvis/tasks', {
        title: newTaskTitle.trim(),
        type: newTaskType
      });
      if (data?.success) {
        setTasks(prev => [data.task, ...prev]);
        setNewTaskTitle('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleTaskStatus = async (task) => {
    const newStatus = task.status === 'pending' ? 'completed' : 'pending';
    try {
      const promptText = `Mark task "${task.title}" as ${newStatus}`;
      const { data } = await API.post('/jarvis/process', {
        prompt: promptText,
        chatHistory: []
      });
      if (data?.success) {
        setTasks(data.data.tasks);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] w-full bg-gradient-to-br from-[#020617] via-[#0b1329] to-[#0f172a] text-white p-4 sm:p-6 flex flex-col font-sans relative overflow-hidden rounded-[32px]">

      {/* Top Background glowing stars/orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-[450px] h-[450px] bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Header Navigation Row */}
      <div className="w-full mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2 animate-pulse">
            <Radio size={14} />
            PulseAi OS v3.2 ACTIVE
          </div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
            PULSEAI COGNITIVE CORE
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Input STT Language Selection */}


          <button
            onClick={() => setSpeechEnabled(!speechEnabled)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border transition duration-300 text-xs font-bold ${speechEnabled
              ? 'bg-blue-500/15 border-blue-500/30 text-blue-400 hover:bg-blue-500/25 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
              : 'bg-white/5 border-white/10 text-gray-500 hover:bg-white/10'
              }`}
            title={speechEnabled ? "Mute Voice Output" : "Unmute Voice Output"}
          >
            {speechEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span>Voice: {speechEnabled ? "ACTIVE (ON)" : "MUTED (OFF)"}</span>
          </button>

          {/* Wake Word continuous listening mode toggle */}
          <button
            onClick={() => {
              setContinuousListening(!continuousListening);
              if (!continuousListening) {
                playWakeSound();
                alert("Wake Word detection active. Say 'Hey PulseAi' or 'PulseAi' to trigger commands.");
              }
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border transition duration-300 text-xs font-bold ${continuousListening
              ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
              : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
              }`}
          >
            <Compass size={16} className={continuousListening ? 'animate-spin' : ''} />
            <span>Wake Word: {continuousListening ? "ACTIVE (ON)" : "STANDBY (OFF)"}</span>
          </button>

          <Link
            to="/"
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition text-xs font-semibold"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>
        </div>
      </div>

      {/* Main Workspace Layout Grid */}
      <div className="w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 z-10">

        {/* Left Side: Jarvis Holographic Core & Tasks/Memories tab deck */}
        <div className="lg:col-span-4 flex flex-col gap-6">

          {/* Hologram Card (Visual Waveform Canvas) */}
          <div className="bg-white/[0.02] backdrop-blur-2xl border border-white/10 rounded-[32px] p-6 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl min-h-[350px]">
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none rounded-[32px]"></canvas>

            {/* Glowing sphere in center */}
            <div className="relative flex items-center justify-center mb-8 z-10">
              <div
                onClick={toggleListening}
                className={`w-32 h-32 rounded-full border-2 flex flex-col items-center justify-center cursor-pointer transition-all duration-500 ${assistantState === 'listening' ? 'border-cyan-400 bg-cyan-500/10 shadow-[0_0_40px_rgba(34,211,238,0.5)] scale-105' :
                  assistantState === 'thinking' ? 'border-purple-500 bg-purple-500/10 shadow-[0_0_40px_rgba(168,85,247,0.5)] border-dashed animate-spin-slow' :
                    assistantState === 'speaking' ? 'border-pink-500 bg-pink-500/10 shadow-[0_0_40px_rgba(236,72,153,0.5)] animate-pulse' :
                      'border-blue-500/40 bg-blue-500/5 hover:border-cyan-400 shadow-[0_0_20px_rgba(59,130,246,0.2)] hover:scale-[1.03]'
                  }`}
              >
                {assistantState === 'listening' ? (
                  <Mic size={38} className="text-cyan-400 animate-pulse" />
                ) : assistantState === 'thinking' ? (
                  <Sparkles size={38} className="text-purple-400" />
                ) : assistantState === 'speaking' ? (
                  <Volume2 size={38} className="text-pink-400" />
                ) : (
                  <Mic size={38} className="text-blue-400 hover:text-cyan-400 transition-colors" />
                )}
              </div>

              {/* Outer ripples */}
              {assistantState === 'listening' && (
                <>
                  <div className="absolute w-36 h-36 rounded-full border border-cyan-500/30 animate-ping"></div>
                  <div className="absolute w-44 h-44 rounded-full border border-cyan-500/10 animate-[ping_1.5s_infinite]"></div>
                </>
              )}
            </div>

            {/* Core status labels */}
            <div className="text-center z-10">
              <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-400 font-mono">
                {assistantState === 'listening' ? "SPEECH CAPTURE ACTIVE" :
                  assistantState === 'thinking' ? "RESOLVING CONTEXT INFERENCE" :
                    assistantState === 'speaking' ? "AUDIO SYNTHESIS FEEDBACK" :
                      "VOICE CORE STANDBY"}
              </h3>
              <p className="text-[11px] text-gray-400 mt-2 max-w-xs px-4">
                {continuousListening
                  ? "Say 'Hey PulseAi' then state plans, routines, or general knowledge."
                  : "Tap center orb or use keyboard interface to command PulseAi."}
              </p>
            </div>
          </div>

          {/* Double-Tabbed Deck (Tasks vs Jarvis Memory Brain) */}
          <div className="bg-white/[0.02] backdrop-blur-2xl border border-white/10 rounded-[32px] p-6 flex-1 flex flex-col shadow-2xl overflow-hidden min-h-[350px]">

            {/* Tabs Header */}
            <div className="flex bg-slate-900/50 p-1.5 rounded-2xl border border-white/10 mb-4">
              <button
                onClick={() => setActiveTab('tasks')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition duration-300 ${activeTab === 'tasks'
                  ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.25)]'
                  : 'text-gray-400 hover:text-white'
                  }`}
              >
                <ListTodo size={14} />
                <span>Tasks & Goals</span>
              </button>
              <button
                onClick={() => setActiveTab('memory')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition duration-300 ${activeTab === 'memory'
                  ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.25)]'
                  : 'text-gray-400 hover:text-white'
                  }`}
              >
                <Brain size={14} />
                <span>PulseAi Memory</span>
              </button>
            </div>

            {/* TAB CONTENT: TASKS & GOALS */}
            {activeTab === 'tasks' && (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Add task manual form */}
                <form onSubmit={handleAddManualTask} className="flex gap-2 mb-4">
                  <input
                    type="text"
                    placeholder="Remember task, goal, reminder..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 text-white placeholder-gray-500 text-xs rounded-xl px-3 py-2.5 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20"
                  />
                  <select
                    value={newTaskType}
                    onChange={(e) => setNewTaskType(e.target.value)}
                    className="bg-[#0f172a] border border-white/10 text-gray-300 text-[10px] rounded-xl px-2 outline-none cursor-pointer"
                  >
                    <option value="task">Task</option>
                    <option value="goal">Goal</option>
                    <option value="reminder">Alert</option>
                    <option value="routine">Routine</option>
                  </select>
                  <button
                    type="submit"
                    className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 transition text-slate-950 shadow-md shadow-cyan-500/10"
                  >
                    <Plus size={16} />
                  </button>
                </form>

                {/* Tasks checklist list */}
                <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[280px] pr-1">
                  {tasks.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 text-xs flex flex-col items-center justify-center gap-2">
                      <ListTodo size={24} className="opacity-30" />
                      <span>No active schedules. Ask PulseAi to create one!</span>
                    </div>
                  ) : (
                    tasks.map(task => (
                      <div
                        key={task._id}
                        className={`flex items-center justify-between p-3 rounded-2xl border transition duration-300 ${task.status === 'completed'
                          ? 'bg-green-500/5 border-green-500/10 opacity-55'
                          : 'bg-white/5 border-white/10 hover:border-white/20'
                          }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            onClick={() => handleToggleTaskStatus(task)}
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${task.status === 'completed'
                              ? 'bg-green-500 border-green-500 text-white'
                              : 'border-white/25 hover:border-cyan-400'
                              }`}
                          >
                            {task.status === 'completed' && <Check size={12} />}
                          </button>
                          <div className="min-w-0">
                            <p className={`text-xs font-semibold truncate ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-200'}`}>
                              {task.title}
                            </p>
                            <span className={`text-[8px] uppercase px-1.5 py-0.5 rounded font-mono font-bold tracking-wider ${task.type === 'goal' ? 'bg-purple-500/15 text-purple-400 border border-purple-500/20' :
                              task.type === 'reminder' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' :
                                task.type === 'routine' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' :
                                  'bg-blue-500/15 text-blue-400 border border-blue-500/20'
                              }`}>
                              {task.type}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => triggerSafeDelete('task', task._id, task.title)}
                          className="text-gray-500 hover:text-red-400 p-1.5 rounded transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: JARVIS BRAIN MEMORY */}
            {activeTab === 'memory' && (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 mb-4 flex gap-2.5 items-start">
                  <Info size={16} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] text-gray-400 leading-relaxed">
                    Here are facts and details PulseAi has stored in long-term memory. Speak to PulseAi like *"Remember that I play golf on Sundays"* to add memories.
                  </p>
                </div>

                {/* Memories list */}
                <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[330px] pr-1">
                  {memories.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 text-xs flex flex-col items-center justify-center gap-2">
                      <Brain size={24} className="opacity-30" />
                      <span>Memory logs are clear. Issue reminders to feed memory.</span>
                    </div>
                  ) : (
                    memories.map(mem => (
                      <div
                        key={mem._id}
                        className="bg-white/5 border border-white/10 hover:border-white/20 p-3.5 rounded-2xl flex items-start justify-between gap-3 transition"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <p className="text-xs text-gray-200 leading-relaxed whitespace-pre-wrap">
                            {mem.content}
                          </p>
                          <div className="flex flex-wrap gap-1.5 items-center">
                            <span className="text-[8px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono">
                              {mem.category}
                            </span>
                            {mem.date && (
                              <span className="text-[8px] font-mono text-gray-400 flex items-center gap-1">
                                <Calendar size={10} />
                                {new Date(mem.date).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => triggerSafeDelete('memory', mem._id, mem.content.substring(0, 20) + '...')}
                          className="text-gray-500 hover:text-red-400 p-1.5 rounded transition flex-shrink-0"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Chat Logs & HUD Console */}
        <div className="lg:col-span-8 flex flex-col bg-white/[0.02] backdrop-blur-2xl border border-white/10 rounded-[32px] shadow-2xl overflow-hidden min-h-[500px]">

          {/* Header indicator */}
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.01]">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
              <span className="text-xs font-bold text-gray-400 tracking-widest font-mono">PULSEAI H.U.D. INTERFACE</span>
            </div>

            {messages.length > 1 && (
              <button
                onClick={() => triggerSafeDelete('logs', null, 'All chat command history')}
                className="text-gray-500 hover:text-red-400 flex items-center gap-1.5 text-xs transition"
              >
                <Trash2 size={14} />
                Clear System Logs
              </button>
            )}
          </div>

          {/* Chat log body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 max-h-[480px]">
            {messages.map((message) => {
              const isAi = message.sender === 'ai';
              return (
                <div
                  key={message.id}
                  className={`flex gap-4 ${isAi ? 'justify-start' : 'justify-end'}`}
                >
                  {isAi && (
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
                      <Bot size={20} className="text-slate-950" />
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] rounded-[24px] p-4 relative group transition duration-300 ${isAi
                      ? message.isError
                        ? 'bg-red-500/10 border border-red-500/25 text-red-300'
                        : 'bg-white/5 border border-white/10 text-gray-200 shadow-md hover:border-white/20'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-medium shadow-xl shadow-cyan-500/10'
                      }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed text-sm">
                      {message.text}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between text-[9px] opacity-50 font-mono">
                      <span>{message.time}</span>
                      {isAi && !message.isError && (
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(message.text);
                            setCopiedId(message.id);
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded transition"
                          title="Copy logs"
                        >
                          {copiedId === message.id ? (
                            <CheckCircle2 size={12} className="text-green-400" />
                          ) : (
                            <Copy size={12} className="text-cyan-400" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {!isAi && (
                    <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                      <UserIcon size={20} className="text-gray-300" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex gap-4 justify-start">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 flex items-center justify-center flex-shrink-0 animate-pulse">
                  <Bot size={20} className="text-slate-950" />
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-3 shadow-md border-dashed animate-pulse">
                  <LoadingSpinner />
                  <span className="text-xs text-purple-400 font-mono tracking-widest uppercase">PulseAi Resolution Matrix Active...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Keyboard input command submission */}
          <form onSubmit={handleSubmit} className="p-6 border-t border-white/10 bg-white/[0.01]">
            <div className="relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  continuousListening
                    ? "Continuous wake detection is active. Speak 'Hey PulseAi'..."
                    : "Enter query prompt (e.g. 'What tasks are incomplete?') or speak..."
                }
                className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 rounded-2xl pl-6 pr-24 py-4 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition text-sm sm:text-base"
                disabled={loading}
                required
              />

              <div className="absolute right-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-3 rounded-xl transition duration-300 ${assistantState === 'listening'
                    ? 'bg-cyan-500 text-slate-950 animate-pulse shadow-[0_0_15px_rgba(34,211,238,0.4)]'
                    : 'bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white'
                    }`}
                  title="Speak command"
                >
                  <Mic size={18} />
                </button>

                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="p-3 rounded-xl bg-cyan-500 text-slate-950 font-bold transition hover:scale-[1.03] disabled:opacity-30 disabled:scale-100 shadow-[0_0_15px_rgba(6,182,212,0.25)]"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. SECURITY CONFIRMATION OVERLAY MODAL */}
      {securityModal.show && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-[#0f172a] border-2 border-red-500/40 rounded-[32px] p-6 max-w-md w-full shadow-2xl relative">
            <div className="flex items-center gap-3 text-red-400 mb-4">
              <ShieldAlert size={28} className="animate-bounce" />
              <h3 className="text-lg font-black font-mono uppercase tracking-wide">{securityModal.title}</h3>
            </div>

            <p className="text-gray-300 text-sm leading-relaxed mb-6">
              {securityModal.message}
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setSecurityModal({ show: false, title: '', message: '', action: null })}
                className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold transition"
              >
                ABORT PROTOCOL
              </button>
              <button
                onClick={securityModal.action}
                className="px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-slate-950 font-black text-xs transition shadow-lg shadow-red-500/20"
              >
                CONFIRM INSTRUCTION
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. CAMERA HUD FEED SCANNER MODAL */}
      {isCameraOpen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-[fadeIn_0.25s_ease-out]">
          <div className="bg-[#0f172a] border border-cyan-500/30 rounded-[32px] p-6 max-w-2xl w-full shadow-2xl relative flex flex-col">
            <button
              onClick={closeCameraFeed}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2.5 text-cyan-400 mb-4">
              <Video size={22} className="animate-pulse" />
              <h3 className="text-md font-bold font-mono tracking-widest uppercase">HUD SCANNER VIDEO FEED</h3>
            </div>

            {/* Video preview container with crosshairs */}
            <div className="relative aspect-video bg-black/60 rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />

              {/* Futuristic scanning target overlay */}
              <div className="absolute inset-0 border-[20px] border-transparent border-t-cyan-500/20 border-b-cyan-500/20 pointer-events-none flex items-center justify-center">
                <div className="w-24 h-24 rounded-full border-2 border-cyan-400/40 border-dashed animate-spin-slow"></div>
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-cyan-400/20 animate-scan"></div>

                {/* Target Corners */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-cyan-400"></div>
                <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-cyan-400"></div>
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-cyan-400"></div>
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-cyan-400"></div>
              </div>
            </div>

            <p className="text-[10px] text-gray-500 text-center font-mono mt-3 uppercase tracking-wider">
              Secure internal sandbox camera channel active
            </p>
          </div>
        </div>
      )}

      {/* 3. SIMULATED DIALER HUD MODAL */}
      {isCalling && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-[#0f172a] border border-blue-500/30 rounded-[32px] p-8 max-w-sm w-full shadow-2xl flex flex-col items-center justify-center text-center">

            {/* Pulsing visual avatar */}
            <div className="relative w-28 h-28 flex items-center justify-center mb-6">
              <div className="absolute inset-0 bg-blue-500/10 rounded-full animate-ping"></div>
              <div className="absolute inset-2 bg-cyan-500/10 rounded-full animate-[ping_1.5s_infinite]"></div>

              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950 z-10 shadow-lg shadow-blue-500/20">
                <Phone size={32} className="animate-[pulse_1s_infinite]" />
              </div>
            </div>

            <h3 className="text-xl font-black font-sans uppercase tracking-tight text-white mb-1">
              Calling {callingPerson}
            </h3>
            <p className="text-xs text-cyan-400 font-mono tracking-widest uppercase mb-6">
              DIALING VIA NATIVE SYSTEM
            </p>

            <button
              onClick={() => setIsCalling(false)}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-red-500 hover:bg-red-600 text-slate-950 font-bold text-xs transition hover:scale-105"
            >
              <PhoneOff size={16} />
              <span>TERMINATE CALL</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIChatbot;
