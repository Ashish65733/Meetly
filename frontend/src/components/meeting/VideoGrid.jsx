import { useElementSize } from "../../hooks/useElementSize";
import { computeLayout } from "../../utils/meetingLayout";
import VideoTile from "./VideoTile";

const GAP = 12;

// Lays the tiles out for however many people are in the call (see utils/meetingLayout.js).
// Every tile is positioned in pixels and keeps its key, so when someone joins or leaves the
// others slide to their new place instead of being recreated (their video never restarts).
// tiles: [{ id, stream, label, muted?, mirrored?, contain? }]
export default function VideoGrid({ tiles }) {
  const [ref, { width, height }] = useElementSize();
  const { tiles: boxes } = computeLayout(tiles.length, width, height, GAP);

  return (
    <div ref={ref} className="relative min-h-0 min-w-0 flex-1">
      {tiles.map(({ id, ...tile }, i) => {
        const box = boxes[i];
        if (!box) return null; // before the first measurement
        return (
          <div
            key={id}
            className="absolute transition-[left,top,width,height] duration-300 ease-out motion-reduce:transition-none"
            style={box}>
            <VideoTile {...tile} />
          </div>
        );
      })}
    </div>
  );
}
