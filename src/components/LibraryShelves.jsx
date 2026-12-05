// LibraryShelves.jsx
// "Library Shelves View" — a full-width, realistic horizontal library with
// three wooden plank shelves stacked top-to-bottom:
//   Top shelf:    Want to Read   — cover cards resting on the plank
//   Middle shelf: Currently Reading — varied-height spines standing on the plank
//   Bottom shelf: Finished       — horizontal "read stack" lying on the plank
//
// Each shelf is a drag-and-drop target. Cover cards and spines each carry a
// compact move menu for accessibility. All existing callbacks (onMove,
// onRemove, onDropMove) are reused so libraryManager state and the page-count
// milestone counter update identically to Classic View.
import { useState } from 'react';
import BookCard from './BookCard.jsx';
import BookSpine from './BookSpine.jsx';
import { Trash } from './icons.jsx';
import { SHELVES, SHELF_LABELS } from '../libraryManager.js';

const MAX_STACK = 6;

function chunkBooks(books, size) {
  const chunks = [];
  for (let i = 0; i < books.length; i += size) {
    chunks.push(books.slice(i, i + size));
  }
  return chunks;
}

function ShelfRow({ shelfKey, label, count, subtitle, children, onDropMove }) {
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };
  const handleDragEnter = (e) => {
    e.preventDefault();
    setDragOver(true);
  };
  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(false);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const bookId = e.dataTransfer.getData('text/plain');
    if (bookId) onDropMove(bookId, shelfKey);
  };

  return (
    <div
      className={`lib-shelf${dragOver ? ' lib-shelf-drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Brass label plate */}
      <div className="lib-shelf-label-bar">
        <span className="lib-shelf-label">{label}</span>
        <span className="lib-shelf-count">{count}</span>
        {subtitle && <span className="lib-shelf-subtitle">{subtitle}</span>}
      </div>

      {/* The recessed alcove behind the books */}
      <div className="lib-shelf-surface">
        {/* Subtle top lighting gradient */}
        <div className="lib-shelf-glow" aria-hidden="true" />
        {children}
      </div>

      {/* The wooden plank — books rest on its top edge */}
      <div className="lib-shelf-plank" aria-hidden="true" />

      {/* Decorative bracket support under the plank */}
      <div className="lib-shelf-bracket" aria-hidden="true">
        <div className="lib-bracket-left" />
        <div className="lib-bracket-right" />
      </div>
    </div>
  );
}

export default function LibraryShelves({
  wantBooks,
  readingBooks,
  finishedBooks,
  finishedTotal,
  onMove,
  onRemove,
  onDropMove,
}) {
  return (
    <section className="library-shelves" aria-label="Library shelves view">
      {/* Decorative top cornice */}
      <div className="lib-cornice" aria-hidden="true" />

      <ShelfRow
        shelfKey={SHELVES.WANT}
        label="Want to Read"
        count={wantBooks.length}
        onDropMove={onDropMove}
      >
        {wantBooks.length === 0 ? (
          <p className="lib-empty">No books here yet.</p>
        ) : (
          <div className="lib-covers">
            {wantBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                draggable
                footer={
                  <CompactMoveMenu
                    book={book}
                    fromShelf={SHELVES.WANT}
                    otherShelves={[SHELVES.READING, SHELVES.FINISHED]}
                    onMove={onMove}
                    onRemove={onRemove}
                  />
                }
              />
            ))}
          </div>
        )}
      </ShelfRow>

      <ShelfRow
        shelfKey={SHELVES.READING}
        label="Currently Reading"
        count={readingBooks.length}
        onDropMove={onDropMove}
      >
        {readingBooks.length === 0 ? (
          <p className="lib-empty">No books here yet.</p>
        ) : (
          <div className="lib-spines">
            {/* Left bookend */}
            <div className="lib-bookend" aria-hidden="true" />
            {readingBooks.map((book) => (
              <BookSpine
                key={book.id}
                book={book}
                fromShelf={SHELVES.READING}
                otherShelves={[SHELVES.WANT, SHELVES.FINISHED]}
                onMove={onMove}
                onRemove={onRemove}
              />
            ))}
            {/* Right bookend */}
            <div className="lib-bookend lib-bookend-right" aria-hidden="true" />
          </div>
        )}
      </ShelfRow>

      <ShelfRow
        shelfKey={SHELVES.FINISHED}
        label="Finished"
        count={finishedBooks.length}
        subtitle={`${finishedTotal.toLocaleString()} pages`}
        onDropMove={onDropMove}
      >
        {finishedBooks.length === 0 ? (
          <p className="lib-empty">No books here yet.</p>
        ) : (
          <div className="lib-stack-row">
            {chunkBooks(finishedBooks, MAX_STACK).map((pile, pi) => (
              <div className="lib-stack" key={pi}>
                {pile.map((book) => (
                  <BookSpine
                    key={book.id}
                    book={book}
                    fromShelf={SHELVES.FINISHED}
                    otherShelves={[SHELVES.WANT, SHELVES.READING]}
                    onMove={onMove}
                    onRemove={onRemove}
                    stacked
                  />
                ))}
              </div>
            ))}
          </div>
        )}
      </ShelfRow>

      {/* Decorative baseboard */}
      <div className="lib-baseboard" aria-hidden="true" />
    </section>
  );
}

function CompactMoveMenu({ book, fromShelf, otherShelves, onMove, onRemove }) {
  const currentLabel = SHELF_LABELS[fromShelf] || 'Shelf';
  return (
    <div className="move-menu">
      <label className="move-label">
        Move:
        <select
          className="move-select"
          value={fromShelf}
          onChange={(e) => {
            const next = e.target.value;
            e.target.value = fromShelf;
            if (next === '__remove') {
              onRemove(book);
            } else if (next !== fromShelf) {
              onMove(book, next);
            }
          }}
          aria-label={`Move or remove ${book.title}`}
        >
          <option value={fromShelf} disabled>
            On: {currentLabel}
          </option>
          {otherShelves.map((shelf) => (
            <option key={shelf} value={shelf}>
              Move to {SHELF_LABELS[shelf]}
            </option>
          ))}
          <option value="__remove">Remove from library</option>
        </select>
      </label>
      <button
        type="button"
        className="btn btn-ghost btn-remove"
        onClick={() => onRemove(book)}
        aria-label={`Remove ${book.title}`}
      >
        <Trash /> Remove
      </button>
    </div>
  );
}
