import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db, auth, signInAsAdmin, checkIsAdmin } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, Trash2, Edit2, ChevronUp, ChevronDown, Search, Languages } from 'lucide-react';

import translations from '../content/translations.json';

const CLAMP_AT = 700;

// A post counts as Bangla when a good share of its letters are Bengali script.
function isBangla(text = '') {
  const bn = (text.match(/[\u0980-\u09FF]/g) || []).length;
  const letters = (text.match(/[A-Za-z\u0980-\u09FF]/g) || []).length || 1;
  return bn / letters > 0.15;
}

function googleTranslateUrl(text) {
  return 'https://translate.google.com/?sl=bn&tl=en&op=translate&text=' + encodeURIComponent(text.slice(0, 4500));
}

// Facebook tributes start with the day they were posted ("May 8, 2026").
// Pull that line out so it can stand in for the site's own posting time.
const LEADING_DATE = /^\s*([A-Z][a-z]+ \d{1,2}, \d{4})\s*\n+/;

function splitPostedDate(text = '') {
  const m = text.match(LEADING_DATE);
  return m ? { date: m[1], body: text.slice(m[0].length) } : { date: null, body: text };
}

function clampText(text) {
  if (text.length <= CLAMP_AT) return text;
  const cut = text.slice(0, 600);
  const lastBreak = Math.max(cut.lastIndexOf('\n'), cut.lastIndexOf(' '), cut.lastIndexOf('।'));
  return cut.slice(0, lastBreak > 400 ? lastBreak : 600).trimEnd() + '…';
}

function MemoryCard({ memory, canManage, isAdmin, onEdit, onDelete, onMoveUp, onMoveDown, showMoveUp, showMoveDown, editingId, editContent, setEditContent, onSaveEdit, onCancelEdit }) {
  const imageFiles = memory.files ? memory.files.filter(f => f.type === 'image') : [];
  const [expanded, setExpanded] = useState(false);
  const [showEnglish, setShowEnglish] = useState(false);
  const translation = translations[memory.id];
  const bangla = isBangla(memory.content);
  const fromFacebook = isFromFacebook(memory);
  const rawText = showEnglish && translation ? translation : (memory.content || '');
  const posted = fromFacebook ? splitPostedDate(memory.content) : { date: null };
  const text = fromFacebook ? splitPostedDate(rawText).body : rawText;
  const isLong = text.length > CLAMP_AT;

  if (editingId === memory.id) {
    return (
      <div className="card memory-card">
        <div className="memory-meta">
          <div>
            <span className="memory-author">{memory.author}</span>
            <span className="memory-date">Editing…</span>
          </div>
        </div>
        <div className="memory-edit-form">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button onClick={onCancelEdit} className="btn" style={{ padding: '0.4rem 0.9rem', background: 'transparent', border: '1px solid var(--color-border)', fontSize: '0.82rem' }}>
              Cancel
            </button>
            <button onClick={() => onSaveEdit(memory.id)} className="btn btn-primary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.82rem' }}>
              Save
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card memory-card">
      {/* ── Header ── */}
      <div className="memory-meta">
        <div>
          <span className="memory-author">{memory.author}</span>
          <span className="memory-date">
            {fromFacebook
              ? posted.date
              : memory.createdAt
              ? formatDistanceToNow(memory.createdAt.toDate(), { addSuffix: true })
              : 'Just now'}
          </span>
        </div>
        {canManage && (
          <div className="memory-actions">
            {isAdmin && (
              <>
                {showMoveUp && (
                  <button className="memory-action-btn edit" onClick={onMoveUp} title="Move up">
                    <ChevronUp size={14} />
                  </button>
                )}
                {showMoveDown && (
                  <button className="memory-action-btn edit" onClick={onMoveDown} title="Move down">
                    <ChevronDown size={14} />
                  </button>
                )}
              </>
            )}
            <button className="memory-action-btn edit" onClick={() => onEdit(memory)} title="Edit">
              <Edit2 size={14} />
            </button>
            <button className="memory-action-btn delete" onClick={() => onDelete(memory.id)} title="Delete">
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {/* ── Content ── */}
      {memory.content && (
        <div className="memory-content">
          {isLong && !expanded ? clampText(text) : text}
        </div>
      )}
      {(isLong || bangla) && (
        <div className="card-links">
          {isLong && (
            <button className="read-more" onClick={() => setExpanded(e => !e)}>
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
          {bangla && translation && (
            <button className="read-more translate" onClick={() => setShowEnglish(v => !v)}>
              <Languages size={14} /> {showEnglish ? 'মূল লেখা দেখুন (original)' : 'Read in English'}
            </button>
          )}
          {bangla && !translation && (
            <a className="read-more translate" href={googleTranslateUrl(memory.content)} target="_blank" rel="noopener noreferrer">
              <Languages size={14} /> Translate to English
            </a>
          )}
        </div>
      )}
      {showEnglish && translation && (
        <p className="translation-note">Translated from Bangla</p>
      )}

      {/* ── Photos ── */}
      {imageFiles.length > 0 && (
        <div className="memory-attachments">
          {imageFiles.length === 1 ? (
            <img
              src={imageFiles[0].url}
              alt={`Shared by ${memory.author}`}
              className="attachment-image"
            />
          ) : (
            <div className="photo-grid">
              {imageFiles.map((file, index) => (
                <img
                  key={index}
                  src={file.url}
                  alt={`Shared by ${memory.author}`}
                  className="attachment-image"
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}


const PAGE_SIZE = 24;
const WIDE_QUERY = '(min-width: 1000px)';

// True on wide screens, where memories sit in two columns.
function useIsWide() {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(WIDE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(WIDE_QUERY);
    const onChange = () => setWide(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return wide;
}

// Rough card height, used to keep the two columns about even.
function estimateHeight(m) {
  const text = Math.min((m.content || '').length, CLAMP_AT);
  const images = (m.files || []).some(f => f.type === 'image') ? 260 : 0;
  return 140 + text * 0.55 + images;
}

// Place each card in whichever column is shorter so far, keeping the
// newest-first order reading left to right, top to bottom.
function splitColumns(items) {
  const cols = [[], []];
  const heights = [0, 0];
  items.forEach((m, i) => {
    const c = heights[0] <= heights[1] ? 0 : 1;
    cols[c].push({ m, i });
    heights[c] += estimateHeight(m);
  });
  return cols;
}
const isFromFacebook = (m) => /via facebook/i.test(m.author || '');

export default function MemoryFeed({ refreshTrigger }) {
  const isWide = useIsWide();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uid, setUid] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  // Adding ?admin to the address shows the admin sign-in button.
  const [adminRequested] = useState(() => new URLSearchParams(window.location.search).has('admin'));
  const [adminMessage, setAdminMessage] = useState('');

  // Browsing
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('all'); // all | here | facebook
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');

  // Who is this visitor? (anonymous id, or a Google account for admins)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setUid(user ? user.uid : null);
      setIsAdmin(await checkIsAdmin(user));
    });
    return () => unsub();
  }, []);

  const handleAdminSignIn = async () => {
    setAdminMessage('');
    try {
      const ok = await signInAsAdmin();
      setIsAdmin(ok);
      if (!ok) setAdminMessage('This account is not an admin.');
    } catch {
      setAdminMessage('Sign-in did not finish.');
    }
  };

  // ── Firestore listener ──
  useEffect(() => {
    setLoading(true);
    try {
      const q = query(collection(db, 'memories'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const memoriesData = [];
        querySnapshot.forEach((d) => {
          memoriesData.push({ id: d.id, ...d.data() });
        });
        // Sort by custom order if it exists, otherwise by createdAt desc
        memoriesData.sort((a, b) => {
          const orderA = a.order ?? Infinity;
          const orderB = b.order ?? Infinity;
          if (orderA !== Infinity && orderB !== Infinity) return orderA - orderB;
          if (orderA !== Infinity) return -1;
          if (orderB !== Infinity) return 1;
          const timeA = a.createdAt?.toDate?.()?.getTime() ?? 0;
          const timeB = b.createdAt?.toDate?.()?.getTime() ?? 0;
          return timeB - timeA;
        });
        setMemories(memoriesData);
        setLoading(false);
      }, (err) => {
        console.error("Firebase fetch error:", err);
        setError("Could not load memories.");
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Setup error:", err);
      setError("Waiting for Firebase configuration.");
      setLoading(false);
    }
  }, [refreshTrigger]);

  // ── Actions ──
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this memory?")) {
      try { await deleteDoc(doc(db, 'memories', id)); }
      catch (err) { alert("Failed to delete memory."); }
    }
  };

  const handleEditClick = (memory) => {
    setEditingId(memory.id);
    setEditContent(memory.content);
  };

  const handleSaveEdit = async (id) => {
    try { await updateDoc(doc(db, 'memories', id), { content: editContent }); setEditingId(null); }
    catch (err) { alert("Failed to update memory."); }
  };

  const handleCancelEdit = () => { setEditingId(null); setEditContent(''); };

  // ── Admin reorder within a column ──
  const handleSwap = async (list, indexA, indexB) => {
    if (indexB < 0 || indexB >= list.length) return;
    const batch = writeBatch(db);
    const newList = [...list];
    [newList[indexA], newList[indexB]] = [newList[indexB], newList[indexA]];
    // Re-index the full memories list with the swap applied
    const fullReordered = [...memories];
    // Find and swap in the full list
    const idA = list[indexA].id;
    const idB = list[indexB].id;
    const fullIdxA = fullReordered.findIndex(m => m.id === idA);
    const fullIdxB = fullReordered.findIndex(m => m.id === idB);
    [fullReordered[fullIdxA], fullReordered[fullIdxB]] = [fullReordered[fullIdxB], fullReordered[fullIdxA]];
    fullReordered.forEach((m, i) => {
      batch.update(doc(db, 'memories', m.id), { order: i });
    });
    try { await batch.commit(); }
    catch (err) { alert("Failed to reorder."); }
  };

  // ── Split memories into two columns (alternating) ──
  const q = search.trim().toLowerCase();
  const filtered = memories.filter(m => {
    if (source === 'here' && isFromFacebook(m)) return false;
    if (source === 'facebook' && !isFromFacebook(m)) return false;
    if (!q) return true;
    return (m.author || '').toLowerCase().includes(q) || (m.content || '').toLowerCase().includes(q);
  });
  const isFiltering = q !== '' || source !== 'all';
  const shown = filtered.slice(0, visibleCount);
  const counts = {
    all: memories.length,
    here: memories.filter(m => !isFromFacebook(m)).length,
    facebook: memories.filter(isFromFacebook).length,
  };

  // ── Render a card ──
  const renderCard = (memory, column, colIndex) => {
    const canManage = isAdmin || (uid && memory.ownerUid === uid);
    return (
      <MemoryCard
        key={memory.id}
        memory={memory}
        canManage={canManage}
        isAdmin={isAdmin}
        onEdit={handleEditClick}
        onDelete={handleDelete}
        onMoveUp={() => handleSwap(column, colIndex, colIndex - 1)}
        onMoveDown={() => handleSwap(column, colIndex, colIndex + 1)}
        showMoveUp={!isFiltering && colIndex > 0}
        showMoveDown={!isFiltering && colIndex < column.length - 1}
        editingId={editingId}
        editContent={editContent}
        setEditContent={setEditContent}
        onSaveEdit={handleSaveEdit}
        onCancelEdit={handleCancelEdit}
      />
    );
  };

  // ── Loading / Error / Empty ──
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
        <Loader2 size={24} style={{ animation: 'spin 2s linear infinite', margin: '0 auto 0.75rem auto' }} />
        <p style={{ fontSize: '0.85rem' }}>Loading memories…</p>
      </div>
    );
  }

  if (error && memories.length === 0) {
    return (
      <div className="card text-center" style={{ backgroundColor: 'var(--color-surface)' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{error}</p>
      </div>
    );
  }

  if (memories.length === 0) {
    return (
      <div className="card text-center" style={{ padding: '3rem 2rem' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-text-secondary)', marginBottom: '0.5rem', fontWeight: 400 }}>
          No memories shared yet.
        </h3>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: 0 }}>
          Be the first to share a story about Afeefa.
        </p>
      </div>
    );
  }

  return (
    <div className="memory-feed">
      {adminRequested && !isAdmin && (
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <button className="btn btn-primary" onClick={handleAdminSignIn}>Sign in as admin</button>
          {adminMessage && <p style={{ marginTop: '0.5rem', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>{adminMessage}</p>}
        </div>
      )}
      {isAdmin && (
        <div style={{ padding: '0.6rem 1rem', marginBottom: '1.5rem', backgroundColor: 'rgba(168,145,122,0.1)', border: '1px solid rgba(168,145,122,0.2)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--color-accent)' }}>
          Admin mode — use ▲ ▼ arrows to reorder memories
        </div>
      )}

      <div className="feed-toolbar">
        <div className="feed-search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search by name or words"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setVisibleCount(PAGE_SIZE); }}
            aria-label="Search memories"
          />
        </div>
        <div className="feed-filters" role="tablist" aria-label="Filter memories">
          {[['all', 'All'], ['here', 'Written here'], ['facebook', 'From Facebook']].map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={source === key}
              className={`chip ${source === key ? 'active' : ''}`}
              onClick={() => { setSource(key); setVisibleCount(PAGE_SIZE); }}
            >
              {label} <span className="chip-count">{counts[key]}</span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="feed-empty">No memories match “{search}”.</p>
      ) : (
        isWide ? (
          <div className="memory-columns">
            {splitColumns(shown).map((col, c) => (
              <div className="memory-list" key={c}>
                {col.map(({ m, i }) => renderCard(m, filtered, i))}
              </div>
            ))}
          </div>
        ) : (
          <div className="memory-list">
            {shown.map((m, i) => renderCard(m, filtered, i))}
          </div>
        )
      )}

      {filtered.length > shown.length && (
        <div className="feed-more">
          <button className="btn btn-ghost" onClick={() => setVisibleCount(c => c + PAGE_SIZE)}>
            Show more memories ({filtered.length - shown.length} left)
          </button>
        </div>
      )}
    </div>
  );
}
