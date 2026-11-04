// BookSpine.jsx
// Renders a book as a vertical spine in "Spine View". Standing spines sit
// side-by-side on a shelf; "stacked" spines (Finished shelf) lie horizontally
// in a pile, like a real stack of completed books. Each spine is draggable
// and has a compact move menu (revealed on hover/focus) for accessibility.
//
// Spine heights and widths are deterministically derived from the book's id
// + pageCount so they vary realistically but stay stable across renders.
import { SHELF_LABELS } from '../libraryManager.js';

const SPINE_COLORS = [
  '#8b4513', '#a0522d', '#cd5c5c', '#4a6fa5', '#2e7d32',
  '#6a4c93', '#c2410c', '#0f766e', '#b45309', '#46556b',
  '#8b3a3a', '#3a5f8b', '#5d4037', '#4527a0', '#ad1457',
];

function hashStr(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function spineColor(book) {
  const str = book.id || book.title || '';
  return SPINE_COLORS[hashStr(str) % SPINE_COLORS.length];
}

function darken(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;
  const factor = 1 - amount;
  r = Math.max(0, Math.min(255, Math.floor(r * factor)));
  g = Math.max(0, Math.min(255, Math.floor(g * factor)));
  b = Math.max(0, Math.min(255, Math.floor(b * factor)));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

// Deterministic varied height between 120 and 190 px; wider books for longer
// titles.  Books with more pages tend slightly taller.
function spineDimensions(book) {
  const h = hashStr(book.id || book.title || '');
  const baseHeight = 130 + (h % 60);          // 130–189 px
  const pageBoost = book.pageCount ? Math.min(20, Math.floor(book.pageCount / 50)) : 0;
  const height = Math.min(210, baseHeight + pageBoost);
  const width = 36 + (h % 14);                 // 36–49 px
  return { height, width };
}

export default function BookSpine({ book, onMove, onRemove, fromShelf, otherShelves, stacked }) {
  const color = spineColor(book);
  const dark = darken(color, 0.25);
  const light = darken(color, -0.08); // slight lighten for top sheen

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', book.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleSelect = (e) => {
    const next = e.target.value;
    e.target.value = fromShelf;
    if (next === '__remove') onRemove(book);
    else if (next !== fromShelf) onMove(book, next);
  };

  const moveSelect = (
    <div className="spine-controls">
      <select
        className="move-select spine-move-select"
        value={fromShelf}
        onChange={handleSelect}
        aria-label={`Move or remove ${book.title}`}
      >
        <option value={fromShelf} disabled>
          On: {SHELF_LABELS[fromShelf]}
        </option>
        {otherShelves.map((s) => (
          <option key={s} value={s}>
            {SHELF_LABELS[s]}
          </option>
        ))}
        <option value="__remove">Remove</option>
      </select>
    </div>
  );

  if (stacked) {
    // A book lying flat shows its spine as a horizontal bar. The length of
    // the bar equals the standing spine height, and the thickness equals the
    // standing spine width — so the proportions match a real book rotated 90°.
    const stand = spineDimensions(book);
    const stackWidth = stand.height;   // spine length becomes horizontal width
    const stackHeight = stand.width;   // spine thickness becomes vertical height

    return (
      <div
        className="book-spine stacked"
        draggable
        onDragStart={handleDragStart}
        style={{
          width: `${stackWidth}px`,
          height: `${stackHeight}px`,
          background: `linear-gradient(to right, ${dark}, ${color} 14%, ${light} 50%, ${color} 86%, ${dark})`,
        }}
        title={book.title}
      >
        <span className="spine-stack-edge" aria-hidden="true" />
        <span className="spine-title-h">{book.title}</span>
        <span className="spine-dot" aria-hidden="true">&middot;</span>
        <span className="spine-author-h">{book.author}</span>
        {book.pageCount && (
          <>
            <span className="spine-dot" aria-hidden="true">&middot;</span>
            <span className="spine-pages-h">{book.pageCount}p</span>
          </>
        )}
        {moveSelect}
      </div>
    );
  }

  const { height, width } = spineDimensions(book);

  return (
    <div
      className="book-spine standing"
      draggable
      onDragStart={handleDragStart}
      style={{
        height: `${height}px`,
        width: `${width}px`,
        background: `linear-gradient(to right, ${dark}, ${color} 12%, ${light} 50%, ${color} 88%, ${dark})`,
      }}
      title={book.title}
    >
      <span className="spine-title">{book.title}</span>
      <span className="spine-author">{book.author}</span>
      {book.pageCount && <span className="spine-pages">{book.pageCount}p</span>}
      {moveSelect}
    </div>
  );
}
