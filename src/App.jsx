import { useState, useEffect } from 'react';
import { X, PenLine } from 'lucide-react';
import MemoryForm from './components/MemoryForm';
import MemoryFeed from './components/MemoryFeed';
import ShootingStars from './components/ShootingStars';
import AboutAfeefa, { hasAboutContent } from './components/AboutAfeefa';
import Interview from './components/Interview';
import { interview } from './content/interview';
import { about } from './content/about';

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const [tab, setTab] = useState('memories');
  const tabs = [
    { id: 'memories', label: 'Memories' },
    { id: 'interview', label: interview.heading },
    ...(hasAboutContent() ? [{ id: 'story', label: about.heading }] : []),
  ];

  const handleMemoryAdded = () => {
    setRefreshTrigger(prev => prev + 1);
    setShareOpen(false);
  };

  // Close the share window with Escape, and stop the page scrolling behind it.
  useEffect(() => {
    if (!shareOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setShareOpen(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [shareOpen]);

  return (
    <div className="container">
      <ShootingStars variant="page" />
      <header className="header">
        <ShootingStars />
        {about.photo && (
          <img className="header-portrait" src={about.photo} alt="Afeefa" />
        )}
        <h1>In Loving Memory of Afeefa</h1>
        <h2 className="header-poem">
          যে গেছে ছায়াপ্রাণ বনবীথিতলে <br />
          যে গেছে অশ্রুময় বন-অন্তরালে
        </h2>
        <div className="header-divider" />
        <p className="header-subtitle">
          For Ayaan and Alaa — so you may always know what a brilliant, kind, and beautiful soul your mother was.
        </p>
        <button className="btn btn-primary header-share" onClick={() => setShareOpen(true)}>
          <PenLine size={16} /> Share a memory
        </button>
      </header>

      <nav className="tabs" role="tablist" aria-label="Sections">
        {tabs.map(({ id, label }) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>

      {tab === 'story' && <AboutAfeefa />}
      {tab === 'interview' && <Interview />}
      {tab === 'memories' && <MemoryFeed refreshTrigger={refreshTrigger} />}

      {shareOpen && (
        <div className="modal-backdrop" onClick={() => setShareOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Share a memory" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShareOpen(false)} aria-label="Close">
              <X size={18} />
            </button>
            <MemoryForm onMemoryAdded={handleMemoryAdded} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
