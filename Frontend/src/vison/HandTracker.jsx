import React, { useEffect, useState } from "react";
import { Hand } from "lucide-react";

export default function HandTracker({
  webcamRef,
  active,
  detectHands,
  onHandsDetected,
}) {
  const [hands, setHands] = useState([]);

  useEffect(() => {
    if (!active) return;

    const interval = setInterval(async () => {
      const video = webcamRef?.current?.video;

      if (video && video.readyState === 4) {
        try {
          const detectedHands = await detectHands(video);

          setHands(detectedHands);

          if (onHandsDetected) {
            onHandsDetected(detectedHands);
          }

          console.log("✋ Detected Hands:", detectedHands);
        } catch (err) {
          console.error("❌ Hand Detection Failed:", err);
        }
      }
    }, 500);

    return () => clearInterval(interval);
  }, [active, webcamRef, detectHands, onHandsDetected]);

  return (
    <div className="bg-[#0b1329]/60 border border-white/10 rounded-3xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Hand size={20} />
        <h3 className="text-white font-bold">
          Hand Tracking
        </h3>
      </div>

      <p className="text-slate-300">
        Hands Detected: {hands.length}
      </p>

      {hands.length > 0 && (
        <p className="text-green-400 mt-2">
          ✋ Hand Found
        </p>
      )}
    </div>
  );
}