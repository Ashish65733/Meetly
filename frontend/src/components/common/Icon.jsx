export default function Icon({
  name,
  size = 24,
  className = "",
  filled = false,
}) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined ${className}`}
      style={{
        fontSize: size,
        fontVariationSettings: `"FILL" ${filled ? 1 : 0}, "wght" 400`,
      }}>
      {name}
    </span>
  );
}
