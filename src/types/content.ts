export type TabId = 'learn' | 'certs' | 'internships' | 'hackathons';

export interface CertItem {
  id: string;
  title: string;
  provider: string;
  costRule: string;
  eligibility: string;
  track: string;
  applyUrl: string;
  lastVerified: string;
}

export interface InternshipItem {
  id: string;
  title: string;
  organization: string;
  mode: 'Remote' | 'Hybrid' | 'On-site';
  track: string;
  deadline: string;
  applyUrl: string;
  lastVerified: string;
}

export interface HackathonItem {
  id: string;
  title: string;
  organizer: string;
  dates: string;
  deadline: string;
  mode: 'Online' | 'Hybrid' | 'On-site (PH)';
  prizes: string;
  registerUrl: string;
  lastVerified: string;
}

export interface VisualNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  sublabel?: string;
  kind: 'cell' | 'stat' | 'badge';
}

export interface VisualEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
  dashed?: boolean;
}

export interface VisualWindowBox {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

export interface VisualScene {
  id: string;
  step: number;
  title: string;
  caption: string;
  activeNodeIds: string[];
  activeEdgeIds: string[];
  windowBox?: VisualWindowBox;
  statOverrides?: Record<string, string>;
}

export interface VisualDeck {
  id: string;
  title: string;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  complexity: {
    time: string;
    space: string;
  };
  viewBox: {
    width: number;
    height: number;
  };
  nodes: VisualNode[];
  edges: VisualEdge[];
  scenes: VisualScene[];
}

export type BookmarkCategory = 'cert' | 'internship' | 'hackathon' | 'visual';
