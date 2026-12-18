import { ArrowUpRight, Bookmark } from 'lucide-react';
import type {
  CertItem,
  HackathonItem,
  InternshipItem,
} from '../types/content';
import {
  getCostSignal,
  getDeadlineSignal,
  matchesCertFilter,
  matchesHackathonFilter,
  matchesInternshipFilter,
  type CertFilterId,
  type HackathonFilterId,
  type InternshipFilterId,
} from '../utils/opportunities';

interface FilterOption<T extends string> {
  id: T;
  label: string;
  count: number;
}

interface FilterBarProps<T extends string> {
  options: FilterOption<T>[];
  activeFilter: T;
  onSelect: (id: T) => void;
  totalVisible: number;
  label: string;
}

function FilterBar<T extends string>({
  options,
  activeFilter,
  onSelect,
  totalVisible,
  label,
}: FilterBarProps<T>) {
  return (
    <div className="filter-toolbar">
      <div className="filter-chips" role="group" aria-label={label}>
        {options.map((opt) => {
          const active = activeFilter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              className={`filter-btn ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => onSelect(opt.id)}
            >
              <span>{opt.label}</span>
              <span className="filter-btn-count">{opt.count}</span>
            </button>
          );
        })}
      </div>
      <span className="filter-summary">
        Showing {totalVisible} {totalVisible === 1 ? 'item' : 'items'}
      </span>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Free Certifications Grid
   -------------------------------------------------------------------------- */

interface CertsSectionProps {
  items: CertItem[];
  activeFilter: CertFilterId;
  onFilterChange: (id: CertFilterId) => void;
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (id: string) => void;
}

export function CertsGrid({
  items,
  activeFilter,
  onFilterChange,
  isBookmarked,
  onToggleBookmark,
}: CertsSectionProps) {
  const options: FilterOption<CertFilterId>[] = [
    { id: 'all', label: 'All', count: items.length },
    {
      id: 'open',
      label: 'Open to All',
      count: items.filter((c) => matchesCertFilter(c, 'open', isBookmarked))
        .length,
    },
    {
      id: 'student-pack',
      label: 'Student ID Free',
      count: items.filter((c) =>
        matchesCertFilter(c, 'student-pack', isBookmarked),
      ).length,
    },
    {
      id: 'saved',
      label: 'Saved',
      count: items.filter((c) => isBookmarked(c.id)).length,
    },
  ];

  const visible = items.filter((item) =>
    matchesCertFilter(item, activeFilter, isBookmarked),
  );

  return (
    <>
      <FilterBar
        options={options}
        activeFilter={activeFilter}
        onSelect={onFilterChange}
        totalVisible={visible.length}
        label="Filter free certifications"
      />

      <div className="opportunity-grid">
        {visible.length === 0 ? (
          <div className="empty-panel">
            <h3 className="empty-panel-title">No matching certifications</h3>
            <p className="empty-panel-desc">
              {activeFilter === 'saved'
                ? 'You have not bookmarked any certifications yet. Save programs you want to finish this semester.'
                : 'No certifications match the selected filter.'}
            </p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onFilterChange('all')}
            >
              Show all certifications
            </button>
          </div>
        ) : (
          visible.map((cert) => {
            const saved = isBookmarked(cert.id);
            const costBadge = getCostSignal(cert.costRule);
            return (
              <article key={cert.id} className="opp-card">
                <div className="opp-card-head">
                  <div className="opp-kicker">
                    <span className="opp-kicker-strong">{cert.track}</span>
                  </div>
                  <button
                    type="button"
                    className={`bookmark-icon-btn ${saved ? 'is-saved' : ''}`}
                    onClick={() => onToggleBookmark(cert.id)}
                    aria-pressed={saved}
                    aria-label={
                      saved
                        ? `Remove ${cert.title} from saved`
                        : `Save ${cert.title}`
                    }
                  >
                    <Bookmark
                      size={16}
                      fill={saved ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                <h3 className="opp-title">{cert.title}</h3>
                <p className="opp-org">{cert.provider}</p>

                <div className="opp-signal-row">
                  <span className="opp-signal-label">Cost Rule</span>
                  <span className="opp-signal-value is-urgent">
                    {costBadge}
                  </span>
                </div>

                <dl className="opp-details">
                  <div className="opp-detail-row">
                    <dt>Details</dt>
                    <dd>{cert.costRule}</dd>
                  </div>
                  <div className="opp-detail-row">
                    <dt>Eligibility</dt>
                    <dd>{cert.eligibility}</dd>
                  </div>
                </dl>

                <div className="opp-card-foot">
                  <span className="verified-stamp">
                    Verified {cert.lastVerified}
                  </span>
                  <a
                    className="opp-cta-link"
                    href={cert.applyUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>Apply</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </article>
            );
          })
        )}
      </div>
    </>
  );
}

/* --------------------------------------------------------------------------
   Internships Grid
   -------------------------------------------------------------------------- */

interface InternshipsSectionProps {
  items: InternshipItem[];
  activeFilter: InternshipFilterId;
  onFilterChange: (id: InternshipFilterId) => void;
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (id: string) => void;
}

export function InternshipsGrid({
  items,
  activeFilter,
  onFilterChange,
  isBookmarked,
  onToggleBookmark,
}: InternshipsSectionProps) {
  const options: FilterOption<InternshipFilterId>[] = [
    { id: 'all', label: 'All', count: items.length },
    {
      id: 'closing-soon',
      label: 'Closing Soon',
      count: items.filter((i) =>
        matchesInternshipFilter(i, 'closing-soon', isBookmarked),
      ).length,
    },
    {
      id: 'remote',
      label: 'Remote',
      count: items.filter((i) =>
        matchesInternshipFilter(i, 'remote', isBookmarked),
      ).length,
    },
    {
      id: 'hybrid',
      label: 'Hybrid',
      count: items.filter((i) =>
        matchesInternshipFilter(i, 'hybrid', isBookmarked),
      ).length,
    },
    {
      id: 'saved',
      label: 'Saved',
      count: items.filter((i) => isBookmarked(i.id)).length,
    },
  ];

  const visible = items.filter((item) =>
    matchesInternshipFilter(item, activeFilter, isBookmarked),
  );

  return (
    <>
      <FilterBar
        options={options}
        activeFilter={activeFilter}
        onSelect={onFilterChange}
        totalVisible={visible.length}
        label="Filter internships"
      />

      <div className="opportunity-grid">
        {visible.length === 0 ? (
          <div className="empty-panel">
            <h3 className="empty-panel-title">No matching internships</h3>
            <p className="empty-panel-desc">
              {activeFilter === 'saved'
                ? 'No saved internships yet. Bookmark programs to track deadlines across cohorts.'
                : 'No internship programs match this filter right now.'}
            </p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onFilterChange('all')}
            >
              Show all internships
            </button>
          </div>
        ) : (
          visible.map((item) => {
            const saved = isBookmarked(item.id);
            const signal = getDeadlineSignal(item.deadline);
            return (
              <article key={item.id} className="opp-card">
                <div className="opp-card-head">
                  <div className="opp-kicker">
                    <span className="opp-kicker-strong">{item.mode}</span>
                    <span className="opp-kicker-sep" aria-hidden="true">
                      /
                    </span>
                    <span>{item.track}</span>
                  </div>
                  <button
                    type="button"
                    className={`bookmark-icon-btn ${saved ? 'is-saved' : ''}`}
                    onClick={() => onToggleBookmark(item.id)}
                    aria-pressed={saved}
                    aria-label={
                      saved
                        ? `Remove ${item.title} from saved`
                        : `Save ${item.title}`
                    }
                  >
                    <Bookmark
                      size={16}
                      fill={saved ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                <h3 className="opp-title">{item.title}</h3>
                <p className="opp-org">{item.organization}</p>

                <div className="opp-signal-row">
                  <span className="opp-signal-label">Window</span>
                  <span
                    className={`opp-signal-value ${signal.isUrgent ? 'is-urgent' : ''}`}
                  >
                    {signal.badge}
                  </span>
                </div>

                <dl className="opp-details">
                  <div className="opp-detail-row">
                    <dt>Deadline</dt>
                    <dd>{item.deadline}</dd>
                  </div>
                  <div className="opp-detail-row">
                    <dt>Track</dt>
                    <dd>{item.track}</dd>
                  </div>
                </dl>

                <div className="opp-card-foot">
                  <span className="verified-stamp">
                    Verified {item.lastVerified}
                  </span>
                  <a
                    className="opp-cta-link"
                    href={item.applyUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>Portal</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </article>
            );
          })
        )}
      </div>
    </>
  );
}

/* --------------------------------------------------------------------------
   Hackathons Grid
   -------------------------------------------------------------------------- */

interface HackathonsSectionProps {
  items: HackathonItem[];
  activeFilter: HackathonFilterId;
  onFilterChange: (id: HackathonFilterId) => void;
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (id: string) => void;
}

export function HackathonsGrid({
  items,
  activeFilter,
  onFilterChange,
  isBookmarked,
  onToggleBookmark,
}: HackathonsSectionProps) {
  const options: FilterOption<HackathonFilterId>[] = [
    { id: 'all', label: 'All', count: items.length },
    {
      id: 'closing-soon',
      label: 'Closing Soon',
      count: items.filter((h) =>
        matchesHackathonFilter(h, 'closing-soon', isBookmarked),
      ).length,
    },
    {
      id: 'online',
      label: 'Online',
      count: items.filter((h) =>
        matchesHackathonFilter(h, 'online', isBookmarked),
      ).length,
    },
    {
      id: 'hybrid',
      label: 'Hybrid',
      count: items.filter((h) =>
        matchesHackathonFilter(h, 'hybrid', isBookmarked),
      ).length,
    },
    {
      id: 'onsite',
      label: 'On-site (PH)',
      count: items.filter((h) =>
        matchesHackathonFilter(h, 'onsite', isBookmarked),
      ).length,
    },
    {
      id: 'saved',
      label: 'Saved',
      count: items.filter((h) => isBookmarked(h.id)).length,
    },
  ];

  const visible = items.filter((item) =>
    matchesHackathonFilter(item, activeFilter, isBookmarked),
  );

  return (
    <>
      <FilterBar
        options={options}
        activeFilter={activeFilter}
        onSelect={onFilterChange}
        totalVisible={visible.length}
        label="Filter hackathons"
      />

      <div className="opportunity-grid">
        {visible.length === 0 ? (
          <div className="empty-panel">
            <h3 className="empty-panel-title">No matching hackathons</h3>
            <p className="empty-panel-desc">
              {activeFilter === 'saved'
                ? 'No saved hackathons yet. Bookmark upcoming sprints or Philippine campus hackathons to keep them handy.'
                : 'No hackathons match the selected filter.'}
            </p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onFilterChange('all')}
            >
              Show all hackathons
            </button>
          </div>
        ) : (
          visible.map((hack) => {
            const saved = isBookmarked(hack.id);
            const signal = getDeadlineSignal(hack.deadline);
            return (
              <article key={hack.id} className="opp-card">
                <div className="opp-card-head">
                  <div className="opp-kicker">
                    <span className="opp-kicker-strong">{hack.mode}</span>
                    <span className="opp-kicker-sep" aria-hidden="true">
                      /
                    </span>
                    <span>{hack.dates}</span>
                  </div>
                  <button
                    type="button"
                    className={`bookmark-icon-btn ${saved ? 'is-saved' : ''}`}
                    onClick={() => onToggleBookmark(hack.id)}
                    aria-pressed={saved}
                    aria-label={
                      saved
                        ? `Remove ${hack.title} from saved`
                        : `Save ${hack.title}`
                    }
                  >
                    <Bookmark
                      size={16}
                      fill={saved ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                <h3 className="opp-title">{hack.title}</h3>
                <p className="opp-org">{hack.organizer}</p>

                <div className="opp-signal-row">
                  <span className="opp-signal-label">Deadline</span>
                  <span
                    className={`opp-signal-value ${signal.isUrgent ? 'is-urgent' : ''}`}
                  >
                    {signal.badge}
                  </span>
                </div>

                <dl className="opp-details">
                  <div className="opp-detail-row">
                    <dt>Registration</dt>
                    <dd>{hack.deadline}</dd>
                  </div>
                  <div className="opp-detail-row">
                    <dt>Prizes</dt>
                    <dd>{hack.prizes}</dd>
                  </div>
                </dl>

                <div className="opp-card-foot">
                  <span className="verified-stamp">
                    Verified {hack.lastVerified}
                  </span>
                  <a
                    className="opp-cta-link"
                    href={hack.registerUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>Register</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </article>
            );
          })
        )}
      </div>
    </>
  );
}
