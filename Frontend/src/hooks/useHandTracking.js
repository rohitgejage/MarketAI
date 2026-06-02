import { useState, useEffect, useCallback } from "react";
import {
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";

export function useHandTracking() {
  const [handLandmarker, setHandLandmarker] = useState(null);
  const [loadingHands, setLoadingHands] = useState(true);

  useEffect(() => {
    const loadModel = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        const detector = await HandLandmarker.createFromOptions(
          vision,
          {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            },
            runningMode: "VIDEO",
            numHands: 2,
          }
        );

        setHandLandmarker(detector);

        console.log("✅ Hand model loaded");
      } catch (err) {
        console.error("❌ Hand Tracking Error:", err);
      } finally {
        setLoadingHands(false);
      }
    };

    loadModel();
  }, []);

  const detectHands = useCallback(
    async (video) => {
      if (!handLandmarker || !video) {
        console.log("❌ Model or video missing");
        return [];
      }

      try {
        const results = handLandmarker.detectForVideo(
          video,
          performance.now()
        );

        return results.landmarks || [];
      } catch (err) {
        console.error("❌ detectForVideo Error:", err);
        return [];
      }
    },
    [handLandmarker]
  );

  return {
    detectHands,
    loadingHands,
  };
}

export default useHandTracking;