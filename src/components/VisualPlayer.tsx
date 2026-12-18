import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileCode2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { VisualDeck } from '../types/content';

interface VisualPlayerProps {
  deck: VisualDeck;
  bookmarked: boolean;
  onToggleBookmark: (id: string) => void;
}

interface CodeLine {
  num: number;
  text: string;
  activeSteps: number[];
}

interface DeckRuleSummary {
  title: string;
  formula: string;
  note: string;
  copyText: string;
  codeLines: CodeLine[];
}

const DECK_ENHANCEMENTS: Record<string, DeckRuleSummary> = {
  'sliding-window-max-sum-k3': {
    title: 'Fixed-Size Sliding Window Invariant',
    formula: 'windowSum = windowSum - nums[right - k] + nums[right]',
    note: 'Maintain a running aggregate instead of re-summing k elements each iteration. Every index enters once and leaves once — cutting O(n * k) down to O(n) time and O(1) space.',
    copyText:
      'Fixed Sliding Window Rule (O(n) time, O(1) space):\nwindowSum = windowSum - nums[right - k] + nums[right]\nmaxSum = Math.max(maxSum, windowSum)',
    codeLines: [
      { num: 1, text: 'let windowSum = sum(nums[0..k-1]);', activeSteps: [1] },
      { num: 2, text: 'let maxSum = windowSum;', activeSteps: [1] },
      { num: 3, text: 'for (let r = k; r < nums.length; r++) {', activeSteps: [2, 3, 4] },
      { num: 4, text: '  windowSum -= nums[r - k];', activeSteps: [2, 3, 4] },
      { num: 5, text: '  windowSum += nums[r];', activeSteps: [2, 3, 4] },
      { num: 6, text: '  maxSum = Math.max(maxSum, windowSum);', activeSteps: [3] },
      { num: 7, text: '}', activeSteps: [] },
      { num: 8, text: 'return maxSum;', activeSteps: [5] },
    ],
  },
};

function formatStepNumber(n: number): string {
  return String(n).padStart(2, '0');
}

export function VisualPlayer({
  deck,
  bookmarked,
  onToggleBookmark,
}: VisualPlayerProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ruleOpen, setRuleOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const totalScenes = deck.scenes.length;
  const currentScene = deck.scenes[sceneIndex] ?? deck.scenes[0];
  const isFinalStep = sceneIndex === totalScenes - 1;
  const enhancement = DECK_ENHANCEMENTS[deck.id];

  // Auto-open summary rule card when learner reaches final step
  useEffect(() => {
    if (isFinalStep) {
      setRuleOpen(true);
    }
  }, [isFinalStep]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSceneIndex((prev) => {
        if (prev >= totalScenes - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalScenes]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const activeNodes = useMemo(
    () => new Set(currentScene.activeNodeIds),
    [currentScene.activeNodeIds],
  );
  const activeEdges = useMemo(
    () => new Set(currentScene.activeEdgeIds),
    [currentScene.activeEdgeIds],
  );

  // Track visited nodes and edges across prior scenes for crisp neutral history
  const visitedNodes = useMemo(() => {
    const visited = new Set<string>();
    for (let i = 0; i < sceneIndex; i += 1) {
      for (const id of deck.scenes[i].activeNodeIds) {
        visited.add(id);
      }
    }
    return visited;
  }, [deck.scenes, sceneIndex]);

  const visitedEdges = useMemo(() => {
    const visited = new Set<string>();
    for (let i = 0; i < sceneIndex; i += 1) {
      for (const id of deck.scenes[i].activeEdgeIds) {
        visited.add(id);
      }
    }
    return visited;
  }, [deck.scenes, sceneIndex]);

  const handlePrev = () => {
    setIsPlaying(false);
    setSceneIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setSceneIndex((prev) => Math.min(totalScenes - 1, prev + 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setSceneIndex(0);
    setRuleOpen(false);
  };

  const handlePlayToggle = () => {
    if (!isPlaying && sceneIndex >= totalScenes - 1) {
      setSceneIndex(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleCopyRule = async () => {
    if (!enhancement) return;
    try {
      await navigator.clipboard.writeText(enhancement.copyText);
      setCopied(true);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = enhancement.copyText;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    }
  };

  return (
    <section
      className="vp-card"
      aria-label={deck.title}
      onKeyDown={handleKeyDown}
    >
      <header className="vp-header">
        <div>
          <p className="vp-meta-line">
            <span>{deck.topic}</span>
            <span aria-hidden="true">/</span>
            <span>{deck.difficulty}</span>
            <span aria-hidden="true">/</span>
            <span>
              Time <span className="vp-meta-accent">{deck.complexity.time}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Space <span className="vp-meta-accent">{deck.complexity.space}</span>
            </span>
          </p>
          <h2 className="vp-title">{deck.title}</h2>
        </div>

        <button
          type="button"
          className={`vp-save-btn ${bookmarked ? 'is-saved' : ''}`}
          onClick={() => onToggleBookmark(deck.id)}
          aria-pressed={bookmarked}
          aria-label={
            bookmarked ? 'Remove walkthrough bookmark' : 'Bookmark walkthrough'
          }
        >
          <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
          <span>{bookmarked ? 'Saved' : 'Save'}</span>
        </button>
      </header>

      <div className="vp-workspace">
        {/* Locked-Coordinate SVG State Machine */}
        <div className="vp-stage-pane">
          <svg
            className="vp-svg"
            viewBox={`0 0 ${deck.viewBox.width} ${deck.viewBox.height}`}
            role="img"
            aria-label={`${deck.title} — Step ${currentScene.step} of ${totalScenes}: ${currentScene.title}`}
          >
            {/* Subtle Baseline Index Axis */}
            <line
              x1={48}
              y1={70}
              x2={672}
              y2={70}
              stroke="#1C202B"
              strokeWidth={1}
            />

            {/* Fixed Edges */}
            {deck.edges.map((edge) => {
              const isActive = activeEdges.has(edge.id);
              const wasVisited = visitedEdges.has(edge.id);
              const midX = (edge.x1 + edge.x2) / 2;
              const midY = (edge.y1 + edge.y2) / 2;
              const labelWidth = edge.label
                ? Math.max(40, edge.label.length * 8 + 16)
                : 44;

              return (
                <g
                  key={edge.id}
                  className="vp-svg-edge-group"
                  opacity={isActive ? 1 : wasVisited ? 0.24 : 0.1}
                >
                  <line
                    className="vp-svg-edge-line"
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke={isActive ? 'var(--accent)' : '#4B5563'}
                    strokeWidth={isActive ? 2 : 1.2}
                    strokeDasharray={edge.dashed ? '5 4' : undefined}
                  />
                  {edge.label && isActive && (
                    <g>
                      <rect
                        x={midX - labelWidth / 2}
                        y={midY - 10}
                        width={labelWidth}
                        height={20}
                        rx={3}
                        fill="#0B0D12"
                        stroke="var(--accent)"
                        strokeWidth={1}
                        strokeDasharray={edge.dashed ? '3 2' : undefined}
                      />
                      <text
                        className="vp-svg-mono-label"
                        x={midX}
                        y={midY + 4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill="#F4F5F7"
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Sliding Window Frame — smoothly translates via transform */}
            {currentScene.windowBox && (
              <g
                className="vp-svg-window-group"
                style={{
                  transform: `translate(${currentScene.windowBox.x}px, ${currentScene.windowBox.y}px)`,
                }}
              >
                <rect
                  x={0}
                  y={0}
                  width={currentScene.windowBox.width}
                  height={currentScene.windowBox.height}
                  rx={6}
                  fill="var(--accent-soft)"
                  stroke="var(--accent)"
                  strokeWidth={1.75}
                  strokeDasharray="6 4"
                />
                <text
                  className="vp-svg-mono-label"
                  x={currentScene.windowBox.width / 2}
                  y={-12}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill="var(--accent)"
                >
                  {currentScene.windowBox.label}
                </text>
              </g>
            )}

            {/* Fixed Nodes (Locked SVG Coordinates Across All Steps) */}
            {deck.nodes.map((node) => {
              const isActive = activeNodes.has(node.id);
              const wasVisited = !isActive && visitedNodes.has(node.id);
              const displayLabel =
                currentScene.statOverrides?.[node.id] ?? node.label;
              const isStat = node.kind === 'stat';

              const strokeColor = isActive
                ? 'var(--accent)'
                : wasVisited
                  ? '#4B5563'
                  : '#222631';
              const fillColor = isActive ? '#141925' : '#11141B';
              const textColor = isActive
                ? '#F4F5F7'
                : wasVisited
                  ? '#9CA3AF'
                  : '#6B7280';
              const subColor = isActive
                ? '#C8CFDC'
                : wasVisited
                  ? '#6B7280'
                  : '#4B5563';

              return (
                <g key={node.id}>
                  <rect
                    className="vp-svg-node-rect"
                    x={node.x}
                    y={node.y}
                    width={node.width}
                    height={node.height}
                    rx={5}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={isActive ? 2 : 1.25}
                    strokeDasharray={
                      wasVisited && !isStat ? '4 3' : undefined
                    }
                  />
                  {/* Subtle single-accent fill tint on active nodes */}
                  {isActive && (
                    <rect
                      x={node.x + 1}
                      y={node.y + 1}
                      width={node.width - 2}
                      height={node.height - 2}
                      rx={4}
                      fill="var(--accent-soft)"
                      pointerEvents="none"
                    />
                  )}
                  <text
                    className="vp-svg-node-text"
                    x={node.x + node.width / 2}
                    y={
                      node.y +
                      (node.sublabel
                        ? node.height / 2 - 2
                        : node.height / 2 + 6)
                    }
                    textAnchor="middle"
                    fontSize={isStat ? '18' : '22'}
                    fontWeight="600"
                    fill={textColor}
                  >
                    {displayLabel}
                  </text>
                  {node.sublabel && (
                    <text
                      className="vp-svg-mono-label"
                      x={node.x + node.width / 2}
                      y={node.y + node.height - 10}
                      textAnchor="middle"
                      fontSize="11"
                      fill={subColor}
                    >
                      {node.sublabel}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Synchronized Code Trace Pane */}
        {enhancement && (
          <div className="vp-code-pane" aria-label="Algorithm code trace">
            <div className="vp-code-head">
              <span>Trace · slidingWindow.ts</span>
              <span>
                Step {formatStepNumber(currentScene.step)} /{' '}
                {formatStepNumber(totalScenes)}
              </span>
            </div>
            <ol className="vp-code-list">
              {enhancement.codeLines.map((line) => {
                const isLineActive = line.activeSteps.includes(
                  currentScene.step,
                );
                return (
                  <li
                    key={line.num}
                    className={`vp-code-line ${isLineActive ? 'is-active' : ''}`}
                  >
                    <span className="vp-code-num" aria-hidden="true">
                      {line.num}
                    </span>
                    <span className="vp-code-marker" aria-hidden="true">
                      {isLineActive ? '▸' : ''}
                    </span>
                    <code className="vp-code-text">{line.text}</code>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>

      {/* Caption Band */}
      <div className="vp-caption-band" aria-live="polite">
        <div className="vp-caption-head">
          <span className="vp-step-counter">
            {formatStepNumber(currentScene.step)} /{' '}
            {formatStepNumber(totalScenes)}
          </span>
          <h3 className="vp-scene-title">{currentScene.title}</h3>
        </div>
        <p className="vp-caption-text">{currentScene.caption}</p>
      </div>

      {/* Playback Controls & Progress Dots */}
      <div className="vp-controls-bar">
        <div className="vp-btn-group">
          <button
            type="button"
            className="btn-secondary"
            onClick={handlePrev}
            disabled={sceneIndex === 0}
            aria-label="Previous step"
          >
            <ChevronLeft size={16} />
            <span>Prev</span>
          </button>

          <button
            type="button"
            className="btn-accent"
            onClick={handlePlayToggle}
            aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            <span>
              {isPlaying
                ? 'Pause'
                : isFinalStep
                  ? 'Replay'
                  : 'Play'}
            </span>
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={handleNext}
            disabled={isFinalStep}
            aria-label="Next step"
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={handleReset}
            aria-label="Reset walkthrough to step 1"
          >
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
        </div>

        <div className="vp-progress-group">
          <div className="vp-step-dots" role="tablist" aria-label="Scene steps">
            {deck.scenes.map((scene, idx) => {
              const isCurrent = idx === sceneIndex;
              const isVisited = idx < sceneIndex;
              return (
                <button
                  key={scene.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Go to step ${scene.step}: ${scene.title}`}
                  className={`vp-step-dot-btn ${
                    isCurrent
                      ? 'is-active'
                      : isVisited
                        ? 'is-visited'
                        : ''
                  }`}
                  onClick={() => {
                    setIsPlaying(false);
                    setSceneIndex(idx);
                  }}
                >
                  <span className="vp-step-dot-visual" aria-hidden="true" />
                </button>
              );
            })}
          </div>

          {enhancement && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setRuleOpen((prev) => !prev)}
              aria-expanded={ruleOpen}
            >
              <FileCode2 size={15} />
              <span>{ruleOpen ? 'Hide Rule' : 'Rule Card'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Lightweight Copyable & Toggleable Summary Rule Card */}
      {enhancement && ruleOpen && (
        <div className="vp-rule-panel" aria-label="Pattern summary rule">
          <div className="vp-rule-head">
            <div className="vp-rule-title-group">
              <span className="vp-rule-kicker">
                {isFinalStep ? 'Final Takeaway · Pattern Rule' : 'Pattern Rule'}
              </span>
              <h4 className="vp-rule-title">{enhancement.title}</h4>
            </div>
            <div className="vp-rule-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={handleCopyRule}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? 'Copied' : 'Copy Rule'}</span>
              </button>
            </div>
          </div>
          <pre className="vp-rule-formula">
            <code>{enhancement.formula}</code>
          </pre>
          <p className="vp-rule-note">{enhancement.note}</p>
        </div>
      )}
    </section>
  );
}
