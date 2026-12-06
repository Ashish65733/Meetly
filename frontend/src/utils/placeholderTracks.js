// ─────────────────────────────────────────────────────────────────────────────
// Placeholder ("fake") tracks.
//
// Why do we need them? A WebRTC call negotiates ONE video section and ONE audio
// section. If a user has no camera (or denies it) and we send nothing, the
// negotiation would have no video section and they could not even RECEIVE other
// people's video. So when a device is missing we send a black frame / silence
// instead. The track is created with enabled = false, so it really sends
// nothing visible or audible.
//
// (This is what the lecture's black() and silence() functions did.)
// ─────────────────────────────────────────────────────────────────────────────

let audioCtx; // one shared AudioContext; browsers limit how many you can create

export function createBlackVideoTrack(width = 640, height = 480) {
  const canvas = Object.assign(document.createElement("canvas"), {
    width,
    height,
  });
  canvas.getContext("2d").fillRect(0, 0, width, height); // paints it black
  const track = canvas.captureStream().getVideoTracks()[0]; // canvas -> video track
  track.enabled = false;
  return track;
}

export function createSilentAudioTrack() {
  audioCtx ??= new AudioContext();
  const destination = audioCtx.createMediaStreamDestination(); // audio sink -> track
  const oscillator = audioCtx.createOscillator(); // a tone source...
  oscillator.connect(destination);
  oscillator.start();
  const track = destination.stream.getAudioTracks()[0];
  track.enabled = false; // ...that we immediately mute
  return track;
}
