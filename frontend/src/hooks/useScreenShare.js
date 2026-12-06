import { useCallback, useEffect, useRef, useState } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// STEP 4: screen sharing.
//
// Sharing = ask the browser for a screen video track, then swap it in place of
// the camera track on every connection (replaceVideoTrack comes from
// usePeerMesh). Stopping swaps the camera track back.
// The user can also stop from the browser's own "Stop sharing" bar, which
// fires track.onended, so we handle that too.
// ─────────────────────────────────────────────────────────────────────────────
export function useScreenShare({ cameraStream, replaceVideoTrack }) {
  const [screenStream, setScreenStream] = useState(null);
  const screenRef = useRef(null);
  const stopRef = useRef(() => {});

  const stopSharing = useCallback(async () => {
    const screen = screenRef.current;
    if (!screen) return;
    screenRef.current = null;
    screen.getTracks().forEach((t) => t.stop());
    setScreenStream(null);
    await replaceVideoTrack(cameraStream?.getVideoTracks()[0] ?? null); // back to camera
  }, [cameraStream, replaceVideoTrack]);

  useEffect(() => {
    stopRef.current = stopSharing;
  }, [stopSharing]);

  const startSharing = useCallback(async () => {
    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      const track = screen.getVideoTracks()[0];
      track.onended = () => stopRef.current(); // user clicked the browser's stop bar
      screenRef.current = screen;
      await replaceVideoTrack(track);
      setScreenStream(screen);
    } catch {
      /* user cancelled the picker: nothing to do */
    }
  }, [replaceVideoTrack]);

  const toggleScreenShare = useCallback(
    () => (screenRef.current ? stopSharing() : startSharing()),
    [startSharing, stopSharing],
  );

  // Leaving the page while sharing: release the screen.
  useEffect(
    () => () => screenRef.current?.getTracks().forEach((t) => t.stop()),
    [],
  );

  return {
    canShare: Boolean(navigator.mediaDevices?.getDisplayMedia),
    isSharing: Boolean(screenStream),
    toggleScreenShare,
    // What MY OWN tile should show: the screen while sharing, else the camera.
    previewStream: screenStream ?? cameraStream,
  };
}
