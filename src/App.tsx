import { useState } from 'react';
import {
  Award,
  Bookmark,
  Briefcase,
  ExternalLink,
  Layers,
  Trophy,
} from 'lucide-react';
import certsData from './data/certs.json';
import internshipsData from './data/internships.json';
import hackathonsData from './data/hackathons.json';
import slidingWindowDeck from './data/visuals/sliding-window/scenes.json';
import { VisualPlayer } from './components/VisualPlayer';
import { useBookmarks } from './hooks/useBookmarks';
import type {
  CertItem,
  HackathonItem,
  InternshipItem,
  TabId,
  VisualDeck,
} from './types/content';

const certs = certsData as CertItem[];
const internships = internshipsData as InternshipItem[];
const hackathons = hackathonsData as HackathonItem[];
const visualDeck = slidingWindowDeck as VisualDeck;

const TABS: { id: TabId; label: string; icon: typeof Layers }[] = [
  { id: 'learn', label: 'Learn', icon: Layers },
  { id: 'certs', label: 'Free Certs', icon: Award },
  { id: 'internships', label: 'Internships', icon: Briefcase },
  { id: 'hackathons', label: 'Hackathons', icon: Trophy },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('learn');
  const [savedOnly, setSavedOnly] = useState(false);
  const { bookmarks, isBookmarked, toggleBookmark } = useBookmarks();

  const visibleCerts = savedOnly
    ? certs.filter((item) => isBookmarked(item.id))
    : certs;
  const visibleInternships = savedOnly
    ? internships.filter((item) => isBookmarked(item.id))
    : internships;
  const visibleHackathons = savedOnly
    ? hackathons.filter((item) => isBookmarked(item.id))
    : hackathons;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            SSS
          </span>
          <div>
            <h1>SariSari Stack</h1>
            <p className="subtitle">
              Filipino-coded tech hub for college students &middot; v0.1
            </p>
          </div>
        </div>

        <button
          type="button"
          className={`icon-btn ${savedOnly ? 'is-bookmarked' : ''}`}
          onClick={() => setSavedOnly((prev) => !prev)}
          aria-pressed={savedOnly}
        >
          <Bookmark size={16} fill={savedOnly ? 'currentColor' : 'none'} />
          <span>Saved ({bookmarks.length})</span>
        </button>
      </header>

      <nav className="tab-bar" role="tablist" aria-label="Main sections">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            className={`tab-btn ${activeTab === id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <main className="content">
        {activeTab === 'learn' && (
          <div className="stack">
            {savedOnly && !isBookmarked(visualDeck.id) ? (
              <p className="empty-state">
                No saved visual decks yet. Turn off the Saved filter or bookmark
                a walkthrough.
              </p>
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
          <div className="card-grid">
            {visibleCerts.length === 0 ? (
              <p className="empty-state">No saved certifications yet.</p>
            ) : (
              visibleCerts.map((cert) => {
                const saved = isBookmarked(cert.id);
                return (
                  <article key={cert.id} className="card">
                    <div className="card-top">
                      <span className="tag">{cert.track}</span>
                      <button
                        type="button"
                        className={`icon-btn ${saved ? 'is-bookmarked' : ''}`}
                        onClick={() => toggleBookmark(cert.id)}
                        aria-pressed={saved}
                        aria-label={`Bookmark ${cert.title}`}
                      >
                        <Bookmark
                          size={15}
                          fill={saved ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                    <h3>{cert.title}</h3>
                    <p className="meta-line">{cert.provider}</p>
                    <dl className="details-list">
                      <div>
                        <dt>Cost Rule</dt>
                        <dd>{cert.costRule}</dd>
                      </div>
                      <div>
                        <dt>Eligibility</dt>
                        <dd>{cert.eligibility}</dd>
                      </div>
                      <div>
                        <dt>Last Verified</dt>
                        <dd>{cert.lastVerified}</dd>
                      </div>
                    </dl>
                    <a
                      className="card-link"
                      href={cert.applyUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>Apply / View Details</span>
                      <ExternalLink size={14} />
                    </a>
                  </article>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'internships' && (
          <div className="card-grid">
            {visibleInternships.length === 0 ? (
              <p className="empty-state">No saved internships yet.</p>
            ) : (
              visibleInternships.map((item) => {
                const saved = isBookmarked(item.id);
                return (
                  <article key={item.id} className="card">
                    <div className="card-top">
                      <span className="tag">{item.mode}</span>
                      <button
                        type="button"
                        className={`icon-btn ${saved ? 'is-bookmarked' : ''}`}
                        onClick={() => toggleBookmark(item.id)}
                        aria-pressed={saved}
                        aria-label={`Bookmark ${item.title}`}
                      >
                        <Bookmark
                          size={15}
                          fill={saved ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                    <h3>{item.title}</h3>
                    <p className="meta-line">{item.organization}</p>
                    <dl className="details-list">
                      <div>
                        <dt>Track</dt>
                        <dd>{item.track}</dd>
                      </div>
                      <div>
                        <dt>Deadline</dt>
                        <dd>{item.deadline}</dd>
                      </div>
                      <div>
                        <dt>Last Verified</dt>
                        <dd>{item.lastVerified}</dd>
                      </div>
                    </dl>
                    <a
                      className="card-link"
                      href={item.applyUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>Program Portal</span>
                      <ExternalLink size={14} />
                    </a>
                  </article>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'hackathons' && (
          <div className="card-grid">
            {visibleHackathons.length === 0 ? (
              <p className="empty-state">No saved hackathons yet.</p>
            ) : (
              visibleHackathons.map((hack) => {
                const saved = isBookmarked(hack.id);
                return (
                  <article key={hack.id} className="card">
                    <div className="card-top">
                      <span className="tag">{hack.mode}</span>
                      <button
                        type="button"
                        className={`icon-btn ${saved ? 'is-bookmarked' : ''}`}
                        onClick={() => toggleBookmark(hack.id)}
                        aria-pressed={saved}
                        aria-label={`Bookmark ${hack.title}`}
                      >
                        <Bookmark
                          size={15}
                          fill={saved ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                    <h3>{hack.title}</h3>
                    <p className="meta-line">{hack.organizer}</p>
                    <dl className="details-list">
                      <div>
                        <dt>Dates</dt>
                        <dd>{hack.dates}</dd>
                      </div>
                      <div>
                        <dt>Deadline</dt>
                        <dd>{hack.deadline}</dd>
                      </div>
                      <div>
                        <dt>Prizes</dt>
                        <dd>{hack.prizes}</dd>
                      </div>
                      <div>
                        <dt>Last Verified</dt>
                        <dd>{hack.lastVerified}</dd>
                      </div>
                    </dl>
                    <a
                      className="card-link"
                      href={hack.registerUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>Register / Event Info</span>
                      <ExternalLink size={14} />
                    </a>
                  </article>
                );
              })
            )}
          </div>
        )}
      </main>
    </div>
  );
}
