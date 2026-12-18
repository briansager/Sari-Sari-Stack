import { useEffect, useState } from 'react';
import { Award, Bookmark, Briefcase, Layers, Trophy } from 'lucide-react';
import certsData from './data/certs.json';
import internshipsData from './data/internships.json';
import hackathonsData from './data/hackathons.json';
import slidingWindowDeck from './data/visuals/sliding-window/scenes.json';
import { BrandMark } from './components/BrandMark';
import {
  CertsGrid,
  HackathonsGrid,
  InternshipsGrid,
} from './components/OpportunityCards';
import { VisualPlayer } from './components/VisualPlayer';
import { useBookmarks } from './hooks/useBookmarks';
import type {
  CertItem,
  HackathonItem,
  InternshipItem,
  TabId,
  VisualDeck,
} from './types/content';
import type {
  CertFilterId,
  HackathonFilterId,
  InternshipFilterId,
} from './utils/opportunities';

const certs = certsData as CertItem[];
const internships = internshipsData as InternshipItem[];
const hackathons = hackathonsData as HackathonItem[];
const visualDeck = slidingWindowDeck as VisualDeck;

type AccentTheme = 'cobalt' | 'crimson';

const ACCENT_STORAGE_KEY = 'sarisari-stack:accent:v1';

function readInitialAccent(): AccentTheme {
  try {
    const stored = window.localStorage.getItem(ACCENT_STORAGE_KEY);
    if (stored === 'crimson' || stored === 'cobalt') {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return 'cobalt';
}

const TABS: {
  id: TabId;
  label: string;
  icon: typeof Layers;
  count: number;
}[] = [
  { id: 'learn', label: 'Learn', icon: Layers, count: 1 },
  { id: 'certs', label: 'Free Certs', icon: Award, count: certs.length },
  {
    id: 'internships',
    label: 'Internships',
    icon: Briefcase,
    count: internships.length,
  },
  {
    id: 'hackathons',
    label: 'Hackathons',
    icon: Trophy,
    count: hackathons.length,
  },
];

const SECTION_META: Record<
  TabId,
  { kicker: string; title: string; lead: string; totalLabel: string }
> = {
  learn: {
    kicker: 'Interactive CS Walkthroughs',
    title: 'Visual Algorithm Playbooks',
    lead: 'Step through fixed-coordinate diagrams synced line-by-line with clean code traces.',
    totalLabel: '1 deck',
  },
  certs: {
    kicker: 'Zero-Cost Credentials',
    title: 'Verified Free Certifications',
    lead: 'Exam vouchers, OpenCourseWare certificates, and student-verified badges with transparent cost rules.',
    totalLabel: `${certs.length} programs`,
  },
  internships: {
    kicker: 'Student Engineering Tracks',
    title: 'Internships & Fellowships',
    lead: 'Remote global fellowships and Philippine tech OJT tracks vetted for college students.',
    totalLabel: `${internships.length} tracks`,
  },
  hackathons: {
    kicker: 'Build & Compete',
    title: 'Campus & Global Hackathons',
    lead: 'Annual Philippine university hackathons alongside open online builder sprints.',
    totalLabel: `${hackathons.length} events`,
  },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('learn');
  const [savedOnly, setSavedOnly] = useState(false);
  const [accent, setAccent] = useState<AccentTheme>(readInitialAccent);

  const [certFilter, setCertFilter] = useState<CertFilterId>('all');
  const [internshipFilter, setInternshipFilter] =
    useState<InternshipFilterId>('all');
  const [hackathonFilter, setHackathonFilter] =
    useState<HackathonFilterId>('all');

  const { bookmarks, isBookmarked, toggleBookmark } = useBookmarks();

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accent);
    try {
      window.localStorage.setItem(ACCENT_STORAGE_KEY, accent);
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [accent]);

  const syncSavedAcrossTabs = (isSavedSelected: boolean) => {
    setSavedOnly(isSavedSelected);
    if (isSavedSelected) {
      setCertFilter('saved');
      setInternshipFilter('saved');
      setHackathonFilter('saved');
    } else {
      setCertFilter((curr) => (curr === 'saved' ? 'all' : curr));
      setInternshipFilter((curr) => (curr === 'saved' ? 'all' : curr));
      setHackathonFilter((curr) => (curr === 'saved' ? 'all' : curr));
    }
  };

  const handleToggleGlobalSaved = () => {
    syncSavedAcrossTabs(!savedOnly);
  };

  const handleCertFilterChange = (next: CertFilterId) => {
    syncSavedAcrossTabs(next === 'saved');
    setCertFilter(next);
  };

  const handleInternshipFilterChange = (next: InternshipFilterId) => {
    syncSavedAcrossTabs(next === 'saved');
    setInternshipFilter(next);
  };

  const handleHackathonFilterChange = (next: HackathonFilterId) => {
    syncSavedAcrossTabs(next === 'saved');
    setHackathonFilter(next);
  };

  const section = SECTION_META[activeTab];

  const renderTabButtons = () =>
    TABS.map(({ id, label, icon: Icon, count }) => {
      const active = activeTab === id;
      return (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={active}
          className={`nav-tab ${active ? 'is-active' : ''}`}
          onClick={() => setActiveTab(id)}
        >
          <Icon size={15} aria-hidden="true" />
          <span>{label}</span>
          <span className="nav-tab-count">{count}</span>
        </button>
      );
    });

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="header-primary-row">
            <button
              type="button"
              className="brand-link"
              onClick={() => setActiveTab('learn')}
              aria-label="SariSari Stack — go to Learn"
            >
              <BrandMark className="brand-mark-svg" />
              <span className="brand-wordmark">SariSari Stack</span>
            </button>

            <nav
              className="desktop-tabs"
              role="tablist"
              aria-label="Main sections"
            >
              {renderTabButtons()}
            </nav>

            <div className="header-actions">
              <button
                type="button"
                className={`saved-toggle-btn ${savedOnly ? 'is-active' : ''}`}
                onClick={handleToggleGlobalSaved}
                aria-pressed={savedOnly}
                aria-label={`Filter saved items (${bookmarks.length} bookmarked)`}
              >
                <Bookmark
                  size={15}
                  fill={savedOnly ? 'currentColor' : 'none'}
                />
                <span>Saved</span>
                <span className="saved-count">{bookmarks.length}</span>
              </button>

              <div
                className="accent-switcher"
                role="group"
                aria-label="Accent color theme"
              >
                <button
                  type="button"
                  className={`accent-swatch-btn ${
                    accent === 'cobalt' ? 'is-selected' : ''
                  }`}
                  onClick={() => setAccent('cobalt')}
                  aria-pressed={accent === 'cobalt'}
                  aria-label="Cobalt accent (#4C7DFF)"
                  title="Cobalt accent"
                >
                  <span
                    className="swatch-chip swatch-chip--cobalt"
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  className={`accent-swatch-btn ${
                    accent === 'crimson' ? 'is-selected' : ''
                  }`}
                  onClick={() => setAccent('crimson')}
                  aria-pressed={accent === 'crimson'}
                  aria-label="Crimson accent (#F05265)"
                  title="Crimson accent"
                >
                  <span
                    className="swatch-chip swatch-chip--crimson"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>

          <nav
            className="mobile-tabs-wrap"
            role="tablist"
            aria-label="Main sections"
          >
            {renderTabButtons()}
          </nav>
        </div>
      </header>

      <main className="main-shell">
        <div className="section-header">
          <div>
            <p className="section-kicker">{section.kicker}</p>
            <h1 className="section-title">{section.title}</h1>
            <p className="section-lead">{section.lead}</p>
          </div>
          <div className="section-stat">
            <strong>{section.totalLabel}</strong> · curated for PH students
          </div>
        </div>

        {activeTab === 'learn' && (
          <div>
            {savedOnly && !isBookmarked(visualDeck.id) ? (
              <div className="empty-panel">
                <h2 className="empty-panel-title">No saved visual decks yet</h2>
                <p className="empty-panel-desc">
                  Turn off the Saved filter or bookmark a walkthrough to keep it
                  pinned for exam and interview prep.
                </p>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleToggleGlobalSaved}
                >
                  Show walkthrough
                </button>
              </div>
            ) : (
              <VisualPlayer
                deck={visualDeck}
                bookmarked={isBookmarked(visualDeck.id)}
                onToggleBookmark={toggleBookmark}
              />
            )}
          </div>
        )}

        {activeTab === 'certs' && (
          <CertsGrid
            items={certs}
            activeFilter={savedOnly ? 'saved' : certFilter}
            onFilterChange={handleCertFilterChange}
            isBookmarked={isBookmarked}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {activeTab === 'internships' && (
          <InternshipsGrid
            items={internships}
            activeFilter={savedOnly ? 'saved' : internshipFilter}
            onFilterChange={handleInternshipFilterChange}
            isBookmarked={isBookmarked}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {activeTab === 'hackathons' && (
          <HackathonsGrid
            items={hackathons}
            activeFilter={savedOnly ? 'saved' : hackathonFilter}
            onFilterChange={handleHackathonFilterChange}
            isBookmarked={isBookmarked}
            onToggleBookmark={toggleBookmark}
          />
        )}
      </main>

      <footer className="site-footer">
        <span>SariSari Stack · Static-first tech hub for Filipino college students</span>
        <span>Bookmarks stored locally in browser</span>
      </footer>
    </>
  );
}
