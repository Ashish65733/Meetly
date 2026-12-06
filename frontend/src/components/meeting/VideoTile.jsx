import { useEffect, useRef } from "react";

// One video box. A <video> element cannot take a MediaStream through a normal
// prop; you must assign `video.srcObject`, which is what the effect does.
export default function VideoTile({
  stream,
  label,
  muted = false,
  mirrored = false,
}) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = stream ?? null;
  }, [stream]);

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-slate-800">
      {/* muted on MY tile, otherwise I would hear myself (echo) */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        className={`h-full w-full object-cover ${mirrored ? "-scale-x-100" : ""}`}
      />
      <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2.5 py-1 text-label-sm text-white">
        {label}
      </span>
    </div>
  );
}
