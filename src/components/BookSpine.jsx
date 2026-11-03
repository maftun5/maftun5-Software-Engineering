// BookSpine.jsx
// Renders a book as a vertical spine in "Spine View". Standing spines sit
// side-by-side on a shelf; "stacked" spines (Finished shelf) lie horizontally
// in a pile, like a real stack of completed books. Each spine is draggable
// and has a compact move menu (revealed on hover/focus) for accessibility.
import { SHELF_LABELS } from '../libraryManager.js';

const SPINE_COLORS = [
  '#8b4513', '#a0522d', '#cd5c5c', '#4a6fa5', '#2e7d32',
  '#6a4c93', '#c2410c', '#0f766e', '#b45309', '#46556b',
  '#8b3a3a', '#3a5f8b',
];

function spineColor(book) {
  let hash = 0;
  const str = book.id || book.title || '';
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return SPINE_COLORS[Math.abs(hash) % SPINE_COLORS.length];
}

function darken(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;
  r = Math.max(0, Math.floor(r * (1 - amount)));
  g = Math.max(0, Math.floor(g * (1 - amount)));
  b = Math.max(0, Math.floor(b * (1 - amount)));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

export default function BookSpine({ book, onMove, onRemove, fromShelf, otherShelves, stacked }) {
  const color = spineColor(book);
  const dark = darken(color, 0.22);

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
    return (
      <div
        className="book-spine stacked"
        draggable
        onDragStart={handleDragStart}
        style={{
          background: `linear-gradient(to right, ${dark}, ${color} 18%, ${color} 82%, ${dark})`,
        }}
        title={book.title}
      >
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

  return (
    <div
      className="book-spine standing"
      draggable
      onDragStart={handleDragStart}
      style={{
        background: `linear-gradient(to right, ${dark}, ${color} 12%, ${color} 88%, ${dark})`,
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
