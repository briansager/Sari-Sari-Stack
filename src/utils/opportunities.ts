import type {
  CertItem,
  HackathonItem,
  InternshipItem,
} from '../types/content';

export interface DeadlineSignal {
  badge: string;
  isUrgent: boolean;
  isRolling: boolean;
}

const MONTH_INDEX: Record<string, number> = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};

/**
 * Computes a concise, deterministic countdown or status signal from
 * human-readable deadline strings without modifying source JSON schemas.
 */
export function getDeadlineSignal(
  deadline: string,
  now: Date = new Date(),
): DeadlineSignal {
  const normalized = deadline.trim().toLowerCase();

  if (normalized.includes('open until') || normalized.includes('sprint')) {
    return {
      badge: 'Active sprint',
      isUrgent: true,
      isRolling: true,
    };
  }

  if (normalized.includes('rolling')) {
    return {
      badge: 'Rolling intake',
      isUrgent: false,
      isRolling: true,
    };
  }

  if (normalized.includes('terms yearly') || normalized.includes('3 terms')) {
    return {
      badge: '3 terms / yr',
      isUrgent: false,
      isRolling: true,
    };
  }

  const matchedMonth = Object.keys(MONTH_INDEX).find((month) =>
    normalized.includes(month),
  );

  if (matchedMonth !== undefined) {
    const monthIdx = MONTH_INDEX[matchedMonth];
    const dayOfMonth = normalized.includes('early')
      ? 7
      : normalized.includes('late')
        ? 25
        : 15;

    const candidate = new Date(now.getFullYear(), monthIdx, dayOfMonth);
    if (candidate.getTime() < now.getTime()) {
      candidate.setFullYear(candidate.getFullYear() + 1);
    }

    const diffDays = Math.max(
      1,
      Math.ceil((candidate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
    );

    if (diffDays <= 60) {
      return {
        badge: `~${diffDays}d left`,
        isUrgent: true,
        isRolling: false,
      };
    }

    const diffMonths = Math.round(diffDays / 30);
    return {
      badge: `~${diffMonths}mo away`,
      isUrgent: diffDays <= 125,
      isRolling: false,
    };
  }

  return {
    badge: deadline,
    isUrgent: false,
    isRolling: false,
  };
}

export function getCostSignal(costRule: string): string {
  const lower = costRule.toLowerCase();
  if (lower.includes('voucher') || lower.includes('student developer pack')) {
    return 'Free via Student Pack';
  }
  if (lower.includes('proctored') || lower.includes('exam')) {
    return 'Free exam + training';
  }
  if (lower.includes('badge') || lower.includes('credly')) {
    return 'Free course + badge';
  }
  if (lower.includes('forever')) {
    return '100% free forever';
  }
  return '100% free certificate';
}

export type CertFilterId = 'all' | 'open' | 'student-pack' | 'saved';
export type InternshipFilterId = 'all' | 'closing-soon' | 'remote' | 'hybrid' | 'saved';
export type HackathonFilterId = 'all' | 'closing-soon' | 'online' | 'hybrid' | 'onsite' | 'saved';

export function matchesCertFilter(
  cert: CertItem,
  filter: CertFilterId,
  isBookmarked: (id: string) => boolean,
): boolean {
  if (filter === 'saved') return isBookmarked(cert.id);
  if (filter === 'student-pack') {
    return /student|school email|voucher/i.test(
      `${cert.costRule} ${cert.eligibility}`,
    );
  }
  if (filter === 'open') {
    return /open to all|open globally/i.test(cert.eligibility);
  }
  return true;
}

export function matchesInternshipFilter(
  item: InternshipItem,
  filter: InternshipFilterId,
  isBookmarked: (id: string) => boolean,
): boolean {
  if (filter === 'saved') return isBookmarked(item.id);
  if (filter === 'remote') return item.mode === 'Remote';
  if (filter === 'hybrid') return item.mode === 'Hybrid';
  if (filter === 'closing-soon') {
    return getDeadlineSignal(item.deadline).isUrgent;
  }
  return true;
}

export function matchesHackathonFilter(
  hack: HackathonItem,
  filter: HackathonFilterId,
  isBookmarked: (id: string) => boolean,
): boolean {
  if (filter === 'saved') return isBookmarked(hack.id);
  if (filter === 'online') return hack.mode === 'Online';
  if (filter === 'hybrid') return hack.mode === 'Hybrid';
  if (filter === 'onsite') return hack.mode === 'On-site (PH)';
  if (filter === 'closing-soon') {
    return getDeadlineSignal(hack.deadline).isUrgent;
  }
  return true;
}
