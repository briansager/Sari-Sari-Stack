import { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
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

export function VisualPlayer({
  deck,
  bookmarked,
  onToggleBookmark,
}: VisualPlayerProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const totalScenes = deck.scenes.length;
  const currentScene = deck.scenes[sceneIndex] ?? deck.scenes[0];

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
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalScenes]);

  const activeNodes = new Set(currentScene.activeNodeIds);
  const activeEdges = new Set(currentScene.activeEdgeIds);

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
  };

  const handlePlayToggle = () => {
    if (!isPlaying && sceneIndex >= totalScenes - 1) {
      setSceneIndex(0);
    }
    setIsPlaying((prev) => !prev);
  };

  return (
    <section className="visual-player" aria-label={deck.title}>
      <header className="visual-header">
        <div>
          <p className="eyebrow">
            {deck.topic} &middot; {deck.difficulty} &middot; Time{' '}
            {deck.complexity.time} &middot; Space {deck.complexity.space}
          </p>
          <h2>{deck.title}</h2>
        </div>
        <button
          type="button"
          className={`icon-btn ${bookmarked ? 'is-bookmarked' : ''}`}
          onClick={() => onToggleBookmark(deck.id)}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? 'Remove visual bookmark' : 'Bookmark visual'}
        >
          <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
          <span>{bookmarked ? 'Saved' : 'Save'}</span>
        </button>
      </header>

      <div className="svg-stage">
        <svg
          viewBox={`0 0 ${deck.viewBox.width} ${deck.viewBox.height}`}
          role="img"
          aria-label={`${deck.title} — Step ${currentScene.step}: ${currentScene.title}`}
        >
          {/* Fixed edges */}
          {deck.edges.map((edge) => {
            const isActive = activeEdges.has(edge.id);
            const midX = (edge.x1 + edge.x2) / 2;
            const midY = (edge.y1 + edge.y2) / 2;
            return (
              <g key={edge.id} opacity={isActive ? 1 : 0.14}>
                <line
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke={
                    isActive
                      ? edge.dashed
                        ? '#F43F5E'
                        : '#38BDF8'
                      : '#64748B'
                  }
                  strokeWidth={isActive ? 2.5 : 1.5}
                  strokeDasharray={edge.dashed ? '6 4' : undefined}
                />
                {edge.label && isActive && (
                  <g>
                    <rect
                      x={midX - 24}
                      y={midY - 11}
                      width={48}
                      height={20}
                      rx={6}
                      fill="#0B0D12"
                      stroke={edge.dashed ? '#F43F5E' : '#38BDF8'}
                      strokeWidth={1}
                    />
                    <text
                      x={midX}
                      y={midY + 3}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill={edge.dashed ? '#FDA4AF' : '#7DD3FC'}
                    >
                      {edge.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Sliding window frame */}
          {currentScene.windowBox && (
            <g>
              <rect
                x={currentScene.windowBox.x}
                y={currentScene.windowBox.y}
                width={currentScene.windowBox.width}
                height={currentScene.windowBox.height}
                rx={12}
                fill="rgba(56, 189, 248, 0.08)"
                stroke="#38BDF8"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              <text
                x={currentScene.windowBox.x + currentScene.windowBox.width / 2}
                y={currentScene.windowBox.y - 10}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#38BDF8"
              >
                {currentScene.windowBox.label}
              </text>
            </g>
          )}

          {/* Fixed nodes */}
          {deck.nodes.map((node) => {
            const isActive = activeNodes.has(node.id);
            const displayLabel =
              currentScene.statOverrides?.[node.id] ?? node.label;
            const isStat = node.kind === 'stat';

            return (
              <g key={node.id}>
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={node.height}
                  rx={10}
                  fill={isActive ? '#162033' : '#111622'}
                  stroke={
                    isActive
                      ? isStat
                        ? '#FACC15'
                        : '#38BDF8'
                      : '#263042'
                  }
                  strokeWidth={isActive ? 2.2 : 1.2}
                />
                <text
                  x={node.x + node.width / 2}
                  y={node.y + (node.sublabel ? node.height / 2 - 2 : node.height / 2 + 5)}
                  textAnchor="middle"
                  fontSize={isStat ? '18' : '22'}
                  fontWeight="700"
                  fill={isActive ? '#F8FAFC' : '#94A3B8'}
                >
                  {displayLabel}
                </text>
                {node.sublabel && (
                  <text
                    x={node.x + node.width / 2}
                    y={node.y + node.height - 10}
                    textAnchor="middle"
                    fontSize="11"
                    fill={isActive ? '#CBD5E1' : '#64748B'}
                  >
                    {node.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="scene-caption">
        <div className="scene-meta">
          <span className="step-pill">
            Step {currentScene.step} / {totalScenes}
          </span>
          <strong>{currentScene.title}</strong>
        </div>
        <p>{currentScene.caption}</p>
      </div>

      <div className="player-controls">
        <div className="control-buttons">
          <button
            type="button"
            className="btn"
            onClick={handlePrev}
            disabled={sceneIndex === 0}
            aria-label="Previous step"
          >
            <ChevronLeft size={16} />
            <span>Prev</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handlePlayToggle}
            aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleNext}
            disabled={sceneIndex === totalScenes - 1}
            aria-label="Next step"
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleReset}
            aria-label="Reset walkthrough"
          >
            <RotateCcw size={16} />
            <span>Reset</span>
          </button>
        </div>

        <div className="step-dots" role="tablist" aria-label="Scene steps">
          {deck.scenes.map((scene, idx) => (
            <button
              key={scene.id}
              type="button"
              role="tab"
              aria-selected={idx === sceneIndex}
              aria-label={`Go to step ${scene.step}: ${scene.title}`}
              className={`step-dot ${idx === sceneIndex ? 'is-active' : ''}`}
              onClick={() => {
                setIsPlaying(false);
                setSceneIndex(idx);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
