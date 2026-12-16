// ─────────────────────────────────────────────────────────────────────────────
// Where each video tile goes in the meeting room, for 1 to 6 people.
//
// A "plan" lists how many tiles sit in each row.
//   landscape (desktop, tablet sideways): 16:9 tiles, the last row is centred
//   portrait  (phones, tablet upright):   tiles fill the whole area
// The shape is decided by the size of the video area, not by a screen-width
// breakpoint, so a phone turned sideways or a narrow window both do the right thing.
// ─────────────────────────────────────────────────────────────────────────────
export const PLANS = {
  landscape: { 1: [1], 2: [2], 3: [2, 1], 4: [2, 2], 5: [3, 2], 6: [3, 3] },
  portrait: {
    1: [1],
    2: [1, 1],
    3: [1, 2],
    4: [2, 2],
    5: [2, 2, 1],
    6: [2, 2, 2],
  },
};

const ASPECT = 16 / 9;

// Meetings hold 6 people at most, but never crash on more: fill rows of equal width.
function planFor(shape, count) {
  if (PLANS[shape][count]) return PLANS[shape][count];
  const perRow =
    shape === "portrait" ? 2 : Math.ceil(Math.sqrt(count * ASPECT));
  const rows = [];
  for (let left = count; left > 0; left -= perRow)
    rows.push(Math.min(perRow, left));
  return rows;
}

// -> { shape, tiles: [{ left, top, width, height }] }  (pixels, one per participant, in order)
export function computeLayout(count, width, height, gap = 12) {
  const shape = height > width ? "portrait" : "landscape";
  if (count < 1 || width <= 0 || height <= 0) return { shape, tiles: [] };

  const plan = planFor(shape, count);
  const rows = plan.length;
  const tiles = [];

  if (shape === "portrait") {
    const h = Math.floor((height - gap * (rows - 1)) / rows);
    plan.forEach((perRow, r) => {
      const w = Math.floor((width - gap * (perRow - 1)) / perRow);
      for (let c = 0; c < perRow; c++) {
        tiles.push({
          left: c * (w + gap),
          top: r * (h + gap),
          width: w,
          height: h,
        });
      }
    });
    return { shape, tiles };
  }

  // landscape: the biggest 16:9 tile that fits the widest row and all the rows
  const widest = Math.max(...plan);
  const byWidth = (width - gap * (widest - 1)) / widest;
  const byHeight = ((height - gap * (rows - 1)) / rows) * ASPECT;
  const w = Math.floor(Math.min(byWidth, byHeight));
  const h = Math.floor(w / ASPECT);
  const top0 = Math.floor((height - (rows * h + gap * (rows - 1))) / 2);

  plan.forEach((perRow, r) => {
    const left0 = Math.floor((width - (perRow * w + gap * (perRow - 1))) / 2);
    for (let c = 0; c < perRow; c++) {
      tiles.push({
        left: left0 + c * (w + gap),
        top: top0 + r * (h + gap),
        width: w,
        height: h,
      });
    }
  });
  return { shape, tiles };
}
