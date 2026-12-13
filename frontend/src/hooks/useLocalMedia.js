import { useCallback, useEffect, useRef, useState } from "react";
import {
  createBlackVideoTrack,
  createSilentAudioTrack,
} from "../utils/placeholderTracks";
import { loadPreferences } from "../utils/preferences";

// Try the best case first, then fall back. This way someone with a mic but no
// camera (or who denies only the camera) can still join.
const ATTEMPTS = [
  { video: true, audio: true },
  { video: true, audio: false },
  { video: false, audio: true },
];

async function openDevices() {
  for (const constraints of ATTEMPTS) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      return {
        stream,
        hasCamera: constraints.video,
        hasMic: constraints.audio,
      };
    } catch {
      /* denied or not found -> try the next option */
    }
  }
  return { stream: new MediaStream(), hasCamera: false, hasMic: false };
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 2: MY OWN camera + microphone.
//
// A MediaStream is a bundle of "tracks" (one video track, one audio track).
// We open it ONCE when the page loads (the lobby preview uses it) and keep the
// same stream for the whole call.
//
// Muting / turning the camera off does NOT re-open devices (the lecture did,
// and had to renegotiate with everybody). We just flip `track.enabled`:
// a disabled track sends black frames / silence and nobody has to renegotiate.
// ─────────────────────────────────────────────────────────────────────────────
export function useLocalMedia() {
  const [stream, setStream] = useState(null);
  const [hasCamera, setHasCamera] = useState(false);
  const [hasMic, setHasMic] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const streamRef = useRef(null); // lets cleanup see the latest stream

  useEffect(() => {
    let cancelled = false; // page closed (or StrictMode re-ran) while waiting?

    (async () => {
      const { stream: s, hasCamera: cam, hasMic: mic } = await openDevices();
      if (cancelled) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      // Make sure the stream ALWAYS has one video + one audio track
      // (see placeholderTracks.js for why).
      if (!s.getVideoTracks().length) s.addTrack(createBlackVideoTrack());
      if (!s.getAudioTracks().length) s.addTrack(createSilentAudioTrack());

      // Settings page: should the camera / mic start ON or OFF when you join?
      const prefs = loadPreferences();
      const startCam = cam && prefs.camera;
      const startMic = mic && prefs.mic;
      if (cam && !startCam)
        s.getVideoTracks().forEach((t) => (t.enabled = false));
      if (mic && !startMic)
        s.getAudioTracks().forEach((t) => (t.enabled = false));

      streamRef.current = s;
      setStream(s);
      setHasCamera(cam);
      setHasMic(mic);
      setCamOn(startCam);
      setMicOn(startMic);
    })();

    return () => {
      cancelled = true;
      // Stopping the tracks is what switches the camera light off.
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const toggleCamera = useCallback(() => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !hasCamera) return;
    track.enabled = !track.enabled;
    setCamOn(track.enabled);
  }, [hasCamera]);

  const toggleMic = useCallback(() => {
    const track = streamRef.current?.getAudioTracks()[0];
    if (!track || !hasMic) return;
    track.enabled = !track.enabled;
    setMicOn(track.enabled);
  }, [hasMic]);

  return {
    stream,
    ready: Boolean(stream),
    hasCamera,
    hasMic,
    camOn,
    micOn,
    toggleCamera,
    toggleMic,
  };
}
