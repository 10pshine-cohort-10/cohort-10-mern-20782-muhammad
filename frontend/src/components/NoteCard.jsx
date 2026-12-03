function toExcerpt(content = '') {
  const text = content
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > 160 ? `${text.slice(0, 160)}…` : text;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function NoteCard({ note, deleting, onOpen, onDelete }) {
  const excerpt = toExcerpt(note.content);

  return (
    <article className={deleting ? 'note-card is-deleting' : 'note-card'}>
      <h2 className="note-card-title">
        <button type="button" className="note-card-open" onClick={() => onOpen(note.id)}>
          {note.title}
        </button>
      </h2>
      {excerpt && <p className="note-card-excerpt">{excerpt}</p>}
      <span className="note-card-date">Updated {formatDate(note.updatedAt)}</span>
      <button
        type="button"
        className="note-card-delete"
        aria-label={`Delete note ${note.title}`}
        onClick={() => onDelete(note)}
        disabled={deleting}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 7h16" />
          <path d="M10 11v6M14 11v6" />
          <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
          <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
        </svg>
      </button>
    </article>
  );
}
