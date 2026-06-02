import { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Zap } from 'lucide-react';

// ─── Commands ────────────────────────────────────────────────────────────────
const COMMANDS = [
  { match: ['youtube'], label: 'YouTube', reply: 'Opening YouTube', url: 'https://youtube.com' },
  { match: ['google'], label: 'Google', reply: 'Opening Google', url: 'https://google.com' },
  { match: ['instagram'], label: 'Instagram', reply: 'Opening Instagram', url: 'https://instagram.com' },
  { match: ['spotify'], label: 'Spotify', reply: 'Opening Spotify', url: 'https://spotify.com' },
  { match: ['whatsapp'], label: 'WhatsApp', reply: 'Opening WhatsApp', url: 'https://web.whatsapp.com' },
  { match: ['gmail'], label: 'Gmail', reply: 'Opening Gmail', url: 'https://mail.google.com' },
  { match: ['facebook'], label: 'Facebook', reply: 'Opening Facebook', url: 'https://facebook.com' },
  { match: ['twitter', 'open x', ' x '], label: 'Twitter', reply: 'Opening Twitter', url: 'https://x.com' },
  { match: ['linkedin'], label: 'LinkedIn', reply: 'Opening LinkedIn', url: 'https://linkedin.com' },
  { match: ['netflix'], label: 'Netflix', reply: 'Opening Netflix', url: 'https://netflix.com' },
  { match: ['telegram'], label: 'Telegram', reply: 'Opening Telegram', url: 'https://web.telegram.org' },
  { match: ['calculator'], label: 'Calculator', reply: 'Done', action: 'calculator' },
  { match: ['notepad', 'note pad'], label: 'Notepad', reply: 'Done', action: 'notepad' },
  { match: ['camera', 'vision ai', 'start camera', 'open camera', 'what do you see', 'read the text', 'count faces', 'analyze scene'], label: 'Vision AI', reply: 'Initializing Vision AI Workspace', action: 'vision-ai' },
  { match: ['file manager', 'files'], label: 'File Manager', reply: 'Done', action: 'files' },
];

// ─── Animated Orb ─────────────────────────────────────────────────────────────
function PulseOrb({ state }) {
  const configs = {
    idle: { outer: '#1e293b', inner: '#0f172a', glow: 'transparent', icon: <Mic size={36} color="rgba(255,255,255,0.2)" /> },
    listening: { outer: '#0891b2', inner: '#06b6d4', glow: '#06b6d455', icon: <Mic size={36} color="white" /> },
    processing: { outer: '#7c3aed', inner: '#8b5cf6', glow: '#8b5cf655', icon: <Zap size={36} color="white" /> },
    speaking: { outer: '#059669', inner: '#10b981', glow: '#10b98155', icon: <Volume2 size={36} color="white" /> },
    muted: { outer: '#374151', inner: '#1f2937', glow: 'transparent', icon: <MicOff size={36} color="#6b7280" /> },
  };
  const c = configs[state] || configs.idle;

  return (
    <div style={{ position: 'relative', width: 180, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Ripple rings - only when listening */}
      {state === 'listening' && (
        <>
          <div style={{ position: 'absolute', inset: -8, borderRadius: '50%', border: '2px solid rgba(6,182,212,0.4)', animation: 'pulse-ring 1.6s ease-out infinite' }} />
          <div style={{ position: 'absolute', inset: -22, borderRadius: '50%', border: '1px solid rgba(6,182,212,0.2)', animation: 'pulse-ring 1.6s ease-out infinite 0.4s' }} />
          <div style={{ position: 'absolute', inset: -38, borderRadius: '50%', border: '1px solid rgba(6,182,212,0.1)', animation: 'pulse-ring 1.6s ease-out infinite 0.8s' }} />
        </>
      )}
      {state === 'speaking' && (
        <>
          <div style={{ position: 'absolute', inset: -8, borderRadius: '50%', border: '2px solid rgba(16,185,129,0.4)', animation: 'pulse-ring 1.2s ease-out infinite' }} />
          <div style={{ position: 'absolute', inset: -22, borderRadius: '50%', border: '1px solid rgba(16,185,129,0.2)', animation: 'pulse-ring 1.2s ease-out infinite 0.3s' }} />
        </>
      )}
      {/* Glow */}
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: c.glow, filter: 'blur(30px)', transition: 'background 0.5s' }} />
      {/* Main circle */}
      <div style={{
        width: 130, height: 130, borderRadius: '50%',
        background: `radial-gradient(circle at 35% 35%, ${c.inner}, ${c.outer})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: state !== 'idle' && state !== 'muted' ? `0 0 50px ${c.glow}, 0 20px 60px rgba(0,0,0,0.6)` : '0 20px 60px rgba(0,0,0,0.6)',
        transform: state === 'listening' ? 'scale(1.06)' : 'scale(1)',
        transition: 'all 0.35s cubic-bezier(.34,1.56,.64,1)',
        position: 'relative',
        animation: state === 'processing' ? 'spin-slow 2s linear infinite' : 'none',
      }}>
        <div style={{ position: 'absolute', top: 18, left: 22, width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', filter: 'blur(6px)' }} />
        {c.icon}
      </div>
    </div>
  );
}

// ─── Waveform ──────────────────────────────────────────────────────────────
function Waveform({ active, color }) {
  const bars = 40;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2.5px', height: 48, width: '100%' }}>
      {Array.from({ length: bars }).map((_, i) => (
        <div key={i} style={{
          width: 2.5, borderRadius: 99,
          background: active ? color : 'rgba(255,255,255,0.06)',
          height: active ? undefined : 3,
          animation: active ? `bar-wave ${0.45 + (i % 7) * 0.07}s ease-in-out infinite alternate` : 'none',
          animationDelay: `${i * 28}ms`,
        }} />
      ))}
    </div>
  );
}

// ─── Main ──────────────────────────────────────────────────────────────────
export default function PulseAI() {
  const [orbState, setOrbState] = useState('idle');   // idle | listening | processing | speaking | muted
  const [muted, setMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [reply, setReply] = useState('');
  const [log, setLog] = useState([]);
  const [supported, setSupported] = useState(true);
  const [micBlocked, setMicBlocked] = useState(false);
  const [started, setStarted] = useState(false);

  const recogRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);
  const shouldRun = useRef(false);
  const mutedRef = useRef(false);
  const logBottom = useRef(null);

  // keep muted ref in sync
  useEffect(() => { mutedRef.current = muted; }, [muted]);

  // ── TTS ────────────────────────────────────────────────────────────────
  const speak = useCallback((text) => {
    synthRef.current?.cancel();
    if (mutedRef.current || !text) return;
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 1.1; utt.pitch = 1; utt.volume = 1;
    const voices = synthRef.current?.getVoices() ?? [];
    const v = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en'))
      || voices.find(v => v.lang.startsWith('en'));
    if (v) utt.voice = v;
    utt.onstart = () => setOrbState('speaking');
    utt.onend = () => setOrbState(shouldRun.current ? 'listening' : 'idle');
    utt.onerror = () => setOrbState(shouldRun.current ? 'listening' : 'idle');
    synthRef.current?.speak(utt);
  }, []);

  // ── Execute Action ───────────────────────────────────────────────────
  const execute = useCallback((cmd) => {
    if (cmd.url) {
      console.log("OPENING:", cmd.url);

      const win = window.open(cmd.url, '_blank');

      if (!win) {
        alert("Popup blocked by browser. Allow popups for localhost.");
      }
    }
    else if (cmd.action === 'notepad') {
      const w = window.open('', 'Notepad', 'width=680,height=500');
      w?.document.write(`<html><head><title>Notepad</title></head><body style="margin:0"><textarea autofocus style="width:100%;height:100vh;border:0;outline:0;font-size:16px;padding:20px;box-sizing:border-box;background:#0f172a;color:#e2e8f0;font-family:monospace"></textarea></body></html>`);
    } else if (cmd.action === 'vision-ai' || cmd.action === 'camera') {
      window.location.href = '/tools/vision';
    } else if (cmd.action === 'calculator') {
      speak('Calculator cannot be opened from the browser.');
    } else if (cmd.action === 'files') {
      speak('File Manager requires a desktop app.');
    }
  }, [speak]);

  // ── Process Voice Text ───────────────────────────────────────────────
  const process = useCallback((text) => {
    const lower = text.toLowerCase();
    setOrbState('processing');

    const matched = COMMANDS.find(c => c.match.some(k => lower.includes(k)));

    if (matched) {
      setReply(matched.reply);
      setLog(l => [...l, { you: text, ai: matched.reply, t: new Date() }]);
      speak(matched.reply);

      console.log("VOICE:", text);
      console.log("MATCH:", matched);

      execute(matched);

      return;
    }

    // Smart replies
    let r = '';
    if (/hello|hi|hey/.test(lower)) r = 'Hello! How can I help?';
    else if (/your name|who are you/.test(lower)) r = "I'm Pulse AI.";
    else if (/time/.test(lower)) r = new Date().toLocaleTimeString();
    else if (/date/.test(lower)) r = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    else if (/stop|quit|sleep|pause/.test(lower)) { r = 'Going to sleep.'; shouldRun.current = false; recogRef.current?.stop(); setStarted(false); }
    else if (/help|what can you do/.test(lower)) r = 'Say: Open YouTube, Google, Spotify, WhatsApp, Gmail, Netflix and more.';
    else if (lower.trim().length > 0) r = 'Please repeat the command.';

    if (r) {
      setReply(r);
      setLog(l => [...l, { you: text, ai: r, t: new Date() }]);
      speak(r);
    } else {
      setOrbState(shouldRun.current ? 'listening' : 'idle');
    }
  }, [speak, execute]);

  // ── Recognition Init ─────────────────────────────────────────────────
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setSupported(false); return; }

    const r = new SR();
    r.continuous = true;
    r.interimResults = true;
    r.lang = 'en-US';
    r.maxAlternatives = 1;

    r.onresult = (e) => {
      let fin = '', intr = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        e.results[i].isFinal ? (fin += e.results[i][0].transcript) : (intr += e.results[i][0].transcript);
      }
      if (intr) setInterim(intr);
      if (fin.trim()) {
        setTranscript(fin.trim());
        setInterim('');
        process(fin.trim());
      }
    };

    r.onerror = (e) => {
      if (e.error === 'not-allowed') { setMicBlocked(true); shouldRun.current = false; setStarted(false); setOrbState('idle'); }
    };

    r.onend = () => {
      if (shouldRun.current) {
        try { r.start(); } catch (_) { }
      } else {
        setOrbState(m => m === 'speaking' ? m : 'idle');
      }
    };

    recogRef.current = r;
    return () => { shouldRun.current = false; r.abort(); synthRef.current?.cancel(); };
  }, [process]);

  // auto-scroll
  useEffect(() => { logBottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [log]);

  // ── Start / Stop ──────────────────────────────────────────────────────
  const startPulse = () => {
    if (!supported) return;
    setMicBlocked(false);
    shouldRun.current = true;
    setStarted(true);
    setOrbState('listening');
    setReply('');
    setTranscript('');
    try { recogRef.current?.start(); } catch (_) { }
    speak("I'm listening.");
  };

  const stopPulse = () => {
    shouldRun.current = false;
    recogRef.current?.stop();
    synthRef.current?.cancel();
    setStarted(false);
    setOrbState('idle');
    setInterim('');
  };

  const toggleMute = () => setMuted(m => { if (!m) synthRef.current?.cancel(); return !m; });

  // wave color
  const waveColor = orbState === 'listening' ? '#06b6d4' : orbState === 'speaking' ? '#10b981' : '#8b5cf6';

  // status text
  const STATUS = {
    idle: 'Tap to activate Pulse AI',
    listening: 'Listening — speak now...',
    processing: 'Processing command...',
    speaking: 'Speaking...',
    muted: 'Muted — listening silently',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#05080f', color: 'white', fontFamily: '"Inter", system-ui, sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', position: 'relative', overflow: 'hidden' }}>

      {/* ── Keyframes ─────────────────────────────────────────────── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        @keyframes pulse-ring  { 0%{transform:scale(1);opacity:.5} 100%{transform:scale(1.7);opacity:0} }
        @keyframes bar-wave    { from{height:3px} to{height:40px} }
        @keyframes spin-slow   { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes fade-up     { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glow-pulse  { 0%,100%{opacity:.6} 50%{opacity:1} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
      `}</style>

      {/* Background radials */}
      <div style={{ position: 'fixed', top: '10%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 65%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '5%', right: '-5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 65%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 780, padding: '28px 16px 48px', display: 'flex', flexDirection: 'column', gap: 0 }}>

        {/* ── Branding ──────────────────────────────────────────── */}
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 14px', borderRadius: 999, background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)', marginBottom: 14 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#06b6d4', animation: 'glow-pulse 1.4s infinite' }} />
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: '#22d3ee', textTransform: 'uppercase' }}>Pulse AI</span>
          </div>
          <h1 style={{ margin: '0 0 8px', fontSize: 'clamp(26px,4vw,42px)', fontWeight: 900, letterSpacing: '-1.5px', background: 'linear-gradient(135deg,#f8fafc 30%,#94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Voice-Controlled Assistant
          </h1>
          <p style={{ margin: 0, color: '#475569', fontSize: 14, fontWeight: 500 }}>
            Ultra-fast · Instant execution · Always listening
          </p>
        </div>

        {/* ── Alerts ─────────────────────────────────────────────── */}
        {!supported && (
          <div style={{ margin: '16px 0', padding: '12px 18px', borderRadius: 14, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5', fontSize: 13, textAlign: 'center' }}>
            ⚠️ Web Speech API not supported — please use <strong>Google Chrome</strong>.
          </div>
        )}
        {micBlocked && (
          <div style={{ margin: '16px 0', padding: '12px 18px', borderRadius: 14, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', color: '#fcd34d', fontSize: 13, textAlign: 'center' }}>
            🔒 Microphone blocked. Allow mic in browser → then refresh.
          </div>
        )}

        {/* ── ORB + WAVE SECTION ─────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, padding: '40px 0 28px' }}>
          <PulseOrb state={muted && started ? 'muted' : orbState} />
          <Waveform active={started && (orbState === 'listening' || orbState === 'speaking')} color={waveColor} />

          {/* Status */}
          <div style={{ fontSize: 14, fontWeight: 600, color: orbState === 'listening' ? '#22d3ee' : orbState === 'speaking' ? '#34d399' : orbState === 'processing' ? '#a78bfa' : '#475569', letterSpacing: '0.02em', transition: 'color 0.4s', animation: started ? 'fade-up 0.3s ease' : 'none' }}>
            {STATUS[muted && started ? 'muted' : orbState]}
          </div>
        </div>

        {/* ── ACTIVATE BUTTON ────────────────────────────────────── */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 32 }}>
          {!started ? (
            <button
              id="pulse-start-btn"
              onClick={startPulse}
              disabled={!supported}
              style={{
                padding: '16px 48px', borderRadius: 999, border: 'none', cursor: supported ? 'pointer' : 'not-allowed',
                background: 'linear-gradient(135deg,#06b6d4,#8b5cf6)',
                color: 'white', fontWeight: 800, fontSize: 16, letterSpacing: '-0.3px',
                display: 'flex', alignItems: 'center', gap: 10,
                boxShadow: '0 8px 32px rgba(6,182,212,0.35)',
                transition: 'all 0.25s', opacity: !supported ? 0.4 : 1,
              }}
              onMouseOver={e => e.currentTarget.style.transform = 'scale(1.04)'}
              onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <Mic size={20} /> Activate Pulse AI
            </button>
          ) : (
            <>
              <button
                id="pulse-stop-btn"
                onClick={stopPulse}
                style={{ padding: '14px 32px', borderRadius: 999, border: '1px solid rgba(239,68,68,0.4)', cursor: 'pointer', background: 'rgba(239,68,68,0.1)', color: '#f87171', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s' }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                onMouseOut={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
              >
                <MicOff size={16} /> Stop
              </button>
              <button
                id="pulse-mute-btn"
                onClick={toggleMute}
                style={{ padding: '14px 32px', borderRadius: 999, border: `1px solid ${muted ? 'rgba(245,158,11,0.5)' : 'rgba(255,255,255,0.1)'}`, cursor: 'pointer', background: muted ? 'rgba(245,158,11,0.12)' : 'rgba(255,255,255,0.04)', color: muted ? '#fbbf24' : '#64748b', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s' }}
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                {muted ? 'Unmute' : 'Mute'}
              </button>
            </>
          )}
        </div>

        {/* ── LIVE TRANSCRIPT ────────────────────────────────────── */}
        {started && (
          <div style={{ borderRadius: 20, background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', padding: '20px 24px', marginBottom: 16, animation: 'fade-up 0.3s ease', minHeight: 72 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#06b6d4', animation: 'glow-pulse 1s infinite' }} />
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', color: '#334155', textTransform: 'uppercase' }}>Live</span>
            </div>
            {interim ? (
              <p style={{ margin: 0, color: '#64748b', fontStyle: 'italic', fontSize: 17, lineHeight: 1.5 }}>"{interim}"</p>
            ) : transcript ? (
              <p style={{ margin: 0, color: '#f1f5f9', fontSize: 17, fontWeight: 600, lineHeight: 1.5 }}>"{transcript}"</p>
            ) : (
              <p style={{ margin: 0, color: '#1e293b', fontSize: 15 }}>Waiting for your command...</p>
            )}

            {/* AI reply inline */}
            {reply && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 24, height: 24, borderRadius: 8, background: 'linear-gradient(135deg,#06b6d4,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Zap size={12} color="white" />
                </div>
                <p style={{ margin: 0, color: '#7dd3fc', fontSize: 15, fontWeight: 600 }}>{reply}</p>
              </div>
            )}
          </div>
        )}

        {/* ── COMMAND LOG ──────────────────────────────────────────── */}
        {log.length > 0 && (
          <div style={{ borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', padding: '18px 20px', animation: 'fade-up 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', color: '#334155', textTransform: 'uppercase' }}>Command Log</span>
              <button onClick={() => setLog([])} style={{ background: 'none', border: 'none', color: '#334155', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>Clear</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 220, overflowY: 'auto' }}>
              {log.map((item, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div style={{ maxWidth: '78%', padding: '8px 14px', borderRadius: '14px 14px 4px 14px', background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.15)', fontSize: 13, color: '#e2e8f0' }}>
                      🎙️ {item.you}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <div style={{ maxWidth: '78%', padding: '8px 14px', borderRadius: '14px 14px 14px 4px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', fontSize: 13, color: '#94a3b8' }}>
                      <span style={{ color: '#22d3ee', fontWeight: 700 }}>⚡</span> {item.ai}
                      <span style={{ color: '#1e293b', fontSize: 10, marginLeft: 8 }}>{item.t.toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={logBottom} />
            </div>
          </div>
        )}

        {/* ── COMMAND CHIPS ────────────────────────────────────────── */}
        {/* <div style={{ marginTop: 24 }}>
          <p style={{ margin: '0 0 12px', textAlign: 'center', fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: '#1e293b', textTransform: 'uppercase' }}>
            Supported Commands
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {COMMANDS.map(c => (
              <span
                key={c.label}
                style={{ padding: '6px 14px', borderRadius: 999, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', fontSize: 12, color: '#475569', fontWeight: 500, cursor: 'pointer', transition: 'all 0.18s' }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(6,182,212,0.08)'; e.currentTarget.style.color = '#22d3ee'; e.currentTarget.style.borderColor = 'rgba(6,182,212,0.25)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.color = '#475569'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; }}
                onClick={() => started && process(`Open ${c.label}`)}
              >
                {c.label}
              </span>
            ))}
          </div> */}
        {/* </div> */}
      </div>
    </div>
  );
}
