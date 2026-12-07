import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { NAV_ITEMS } from "../../config/nav";

export default function PillNav({ className = "" }) {
  const { pathname } = useLocation();
  const itemRefs = useRef({});
  const [box, setBox] = useState(null); // { left, width } of the active item

  const activeTo = NAV_ITEMS.find(
    (i) => pathname === i.to || pathname.startsWith(`${i.to}/`),
  )?.to;

  useEffect(() => {
    const measure = () => {
      const el = itemRefs.current[activeTo];
      setBox(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    };
    const raf = requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure); // re-measure when fonts load / screen resizes
    Object.values(itemRefs.current).forEach((el) => el && ro.observe(el));
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [activeTo]);

  return (
    <nav
      aria-label="Primary"
      className={`relative items-center gap-1 rounded-full bg-surface-container-low p-1.5 ${className}`}>
      {box && (
        <span
          aria-hidden="true"
          className="absolute bottom-1.5 left-0 top-1.5 rounded-full bg-primary-container shadow-sm transition-[transform,width] duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(${box.left}px)`, width: box.width }}
        />
      )}
      {NAV_ITEMS.map(({ label, to }) => (
        <NavLink
          key={to}
          to={to}
          ref={(el) => {
            itemRefs.current[to] = el;
          }}
          className={({ isActive }) =>
            `relative z-10 whitespace-nowrap rounded-full px-5 py-2 text-body-md transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/50 ${
              isActive
                ? `text-on-primary ${box ? "" : "bg-primary-container"}`
                : "text-on-surface hover:text-primary"
            }`
          }>
          {({ isActive }) => (
            <span
              data-label={label}
              className={`block text-center after:invisible after:block after:h-0 after:overflow-hidden after:font-bold after:content-[attr(data-label)] ${
                isActive ? "font-bold" : "font-medium"
              }`}>
              {label}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
