// Shelf.jsx
// Shows one shelf as a realistic wooden cabinet panel. Used for all three
// shelves: "Want to Read", "Currently Reading", and "Finished". Supports two
// view modes: "cover" (book cards with front covers) and "spine" (vertical
// book spines on a wooden shelf; Finished books stack horizontally).
//
// In cover view the cabinet has a warm wood interior and cards rest on a
// visible bottom shelf board. In spine view the full cabinet is dark wood
// with spines/stacks resting on the bottom board.
//
// Each shelf is a drag-and-drop target — books dragged from any shelf land
// here. The inline MoveMenu dropdown remains as a keyboard/pointer fallback.
import { useState } from 'react';
import BookCard from './BookCard.jsx';
import BookSpine from './BookSpine.jsx';
import { Trash } from './icons.jsx';
import { SHELF_LABELS } from '../libraryManager.js';

// Maximum books per horizontal pile in the Finished cabinet. Extra piles are
// placed side-by-side so the shelf grows horizontally, not infinitely tall.
const MAX_STACK = 6;

function chunkBooks(books, size) {
  const chunks = [];
  for (let i = 0; i < books.length; i += size) {
    chunks.push(books.slice(i, i + size));
  }
  return chunks;
}

export default function Shelf({
  title,
  subtitle,
  books,
  onMove,
  onRemove,
  fromShelf,
  otherShelves = [],
  viewMode = 'cover',
  onDropMove,
}) {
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
    if (bookId) onDropMove(bookId, fromShelf);
  };

  const isSpine = viewMode === 'spine';
  const stacked = isSpine && fromShelf === 'finished';

  return (
    <section
      className={`shelf cabinet${isSpine ? ' cabinet-spine' : ''}${dragOver ? ' shelf-drag-over' : ''}`}
      aria-label={title}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <header className="shelf-header cabinet-header">
        <h2 className="shelf-title">{title}</h2>
        <span className="shelf-count">{books.length}</span>
      </header>
      {subtitle && <p className="shelf-subtitle">{subtitle}</p>}

      <div className="cabinet-interior">
        {books.length === 0 ? (
          <p className="shelf-empty">No books here yet.</p>
        ) : isSpine ? (
          <div className="cabinet-spine-area">
            {stacked ? (
              <div className="stack-row">
                {chunkBooks(books, MAX_STACK).map((pile, pi) => (
                  <div className="spine-row spine-stacked" key={pi}>
                    {pile.map((book) => (
                      <BookSpine
                        key={book.id}
                        book={book}
                        fromShelf={fromShelf}
                        otherShelves={otherShelves}
                        onMove={onMove}
                        onRemove={onRemove}
                        stacked={stacked}
                      />
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="spine-row">
                {books.map((book) => (
                  <BookSpine
                    key={book.id}
                    book={book}
                    fromShelf={fromShelf}
                    otherShelves={otherShelves}
                    onMove={onMove}
                    onRemove={onRemove}
                    stacked={stacked}
                  />
                ))}
              </div>
            )}
            <div className="cabinet-board" aria-hidden="true" />
          </div>
        ) : (
          <div className="cabinet-cover-area">
            <div className="book-grid">
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  draggable
                  footer={
                    <MoveMenu
                      book={book}
                      fromShelf={fromShelf}
                      otherShelves={otherShelves}
                      onMove={onMove}
                      onRemove={onRemove}
                    />
                  }
                />
              ))}
            </div>
            <div className="cabinet-board" aria-hidden="true" />
          </div>
        )}
      </div>
    </section>
  );
}

// A small native <select> that lets the user move the book to either of the
// other shelves, or remove it. Native select = no extra dependencies and works
// on mobile. The first option is a non-actionable label.
function MoveMenu({ book, fromShelf, otherShelves, onMove, onRemove }) {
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
