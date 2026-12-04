import { useLayoutEffect, useRef, useState } from "react";

// Animates its own height whenever the content's height changes (tab switch,
// error messages, strength meter). PAD keeps focus rings from being clipped.
const PAD = 6;

export default function AnimatedHeight({ children }) {
  const inner = useRef(null);
  const [height, setHeight] = useState("auto");

  useLayoutEffect(() => {
    const el = inner.current;
    setHeight(el.offsetHeight);
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      style={{
        height: height === "auto" ? height : height + PAD * 2,
        margin: -PAD,
        padding: PAD,
      }}
      className="overflow-hidden transition-[height] duration-300 ease-out motion-reduce:transition-none">
      <div ref={inner}>{children}</div>
    </div>
  );
}
