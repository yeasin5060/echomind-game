import { Play, Pause, RotateCcw, Lightbulb, Grid3X3, Zap, Shield, Flame, Calendar } from 'lucide-react';

export default function GameControls({
  status,
  mode,
  setMode,
  gridSize,
  setGridSize,
  difficulty,
  setDifficulty,
  dailyMode,
  setDailyMode,
  dailyBestToday,
  hintAvailable,
  onStart,
  onReplaySequence,
  onTogglePause,
  onReset,
  theme
}) {
  const isGameActive = status !== 'idle' && status !== 'gameOver';
  const supportsReplay = mode === 'sequence' || mode === 'reverse';

  return (
    <div className="controls-container">
      {/* Primary Action Buttons */}
      <div className="primary-actions">
        {!isGameActive ? (
          <div className="start-action-row">
            <button
              type="button"
              className="btn btn-primary start-btn pulse-glow"
              onClick={onStart}
              style={{
                background: dailyMode
                  ? `linear-gradient(135deg, #f59e0b, ${theme.primary})`
                  : `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                boxShadow: `0 0 20px ${theme.glow}`
              }}
            >
              <Play size={18} fill="currentColor" />
              <span>
                {status === 'gameOver'
                  ? 'Play Again'
                  : dailyMode
                    ? 'Start Daily Sync'
                    : 'Initiate Echo'}
              </span>
            </button>

            {status === 'idle' && (
              <button
                type="button"
                className={`btn daily-toggle-btn ${dailyMode ? 'active' : ''}`}
                onClick={() => setDailyMode(!dailyMode)}
                title={
                  dailyMode
                    ? `Daily Challenge active (+30% score)${dailyBestToday > 0 ? ` · Today's Best: ${dailyBestToday}` : ''}`
                    : 'Toggle Daily Seeded Challenge (+30% Score)'
                }
                aria-pressed={dailyMode}
                style={dailyMode ? { borderColor: '#f59e0b', color: '#fbbf24', background: 'rgba(245, 158, 11, 0.16)' } : {}}
              >
                <Calendar size={15} />
                <span>Daily</span>
                {dailyBestToday > 0 && <span className="daily-done-dot" aria-hidden="true" />}
              </button>
            )}
          </div>
        ) : (
          <div className="ingame-action-group">
            <button
              type="button"
              className="btn btn-secondary pause-btn"
              onClick={onTogglePause}
              disabled={status !== 'userTurn' && status !== 'paused'}
              title="Pause / Resume (P)"
            >
              {status === 'paused' ? (
                <>
                  <Play size={16} fill="currentColor" /> Resume
                </>
              ) : (
                <>
                  <Pause size={16} /> Pause
                </>
              )}
            </button>

            {supportsReplay && (
              <button
                type="button"
                className={`btn btn-hint ${!hintAvailable ? 'disabled' : ''}`}
                onClick={onReplaySequence}
                disabled={!hintAvailable || status !== 'userTurn'}
                title={hintAvailable ? 'Replay sequence echo (H)' : 'Hint used — recharges every 3 levels'}
              >
                <Lightbulb size={16} color={hintAvailable ? '#f59e0b' : '#6b7280'} />
                <span>Replay</span>
              </button>
            )}

            <button
              type="button"
              className="btn btn-secondary reset-btn"
              onClick={onReset}
              title="Quit to Menu"
              aria-label="Quit to Menu"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Mode & Configuration Pickers - ONLY shown on idle start screen */}
      {status === 'idle' && (
        <div className="settings-panel">
          {/* Mode Selector */}
          <div className="setting-group">
            <span className="setting-label">Mode</span>
            <div className="pill-group mode-pill-group">
              <button
                type="button"
                className={`pill-btn ${mode === 'sequence' ? 'active' : ''}`}
                onClick={() => setMode('sequence')}
                style={mode === 'sequence' ? { background: theme.primary, color: '#fff' } : {}}
              >
                <span className="text-desktop">Sequence</span>
                <span className="text-mobile">Seq</span>
              </button>
              <button
                type="button"
                className={`pill-btn ${mode === 'reverse' ? 'active' : ''}`}
                onClick={() => setMode('reverse')}
                title="Echo the sequence in reverse order"
                style={mode === 'reverse' ? { background: theme.primary, color: '#fff' } : {}}
              >
                <span className="text-desktop">Reverse</span>
                <span className="text-mobile">Rev</span>
              </button>
              <button
                type="button"
                className={`pill-btn ${mode === 'matrix' ? 'active' : ''}`}
                onClick={() => setMode('matrix')}
                style={mode === 'matrix' ? { background: theme.primary, color: '#fff' } : {}}
              >
                Matrix
              </button>
              <button
                type="button"
                className={`pill-btn ${mode === 'match' ? 'active' : ''}`}
                onClick={() => setMode('match')}
                style={mode === 'match' ? { background: theme.primary, color: '#fff' } : {}}
              >
                Pairs
              </button>
              <button
                type="button"
                className={`pill-btn ${mode === 'blitz' ? 'active' : ''}`}
                onClick={() => setMode('blitz')}
                title="Neural Blitz: Tap glowing targets fast, avoid red traps!"
                style={mode === 'blitz' ? { background: theme.primary, color: '#fff' } : {}}
              >
                Blitz
              </button>
            </div>
          </div>

          {/* Grid Size */}
          <div className="setting-group">
            <span className="setting-label">
              <Grid3X3 size={12} className="inline-icon" /> Grid
            </span>
            <div className="pill-group">
              <button
                type="button"
                className={`pill-btn ${gridSize === 3 ? 'active' : ''}`}
                onClick={() => setGridSize(3)}
                style={gridSize === 3 ? { borderColor: theme.secondary, color: theme.secondary } : {}}
              >
                3 × 3
              </button>
              <button
                type="button"
                className={`pill-btn ${gridSize === 4 ? 'active' : ''}`}
                onClick={() => setGridSize(4)}
                title="4x4 Pro Grid (+25% Score)"
                style={gridSize === 4 ? { borderColor: theme.secondary, color: theme.secondary } : {}}
              >
                4 × 4
              </button>
              <button
                type="button"
                className={`pill-btn ${gridSize === 5 ? 'active' : ''}`}
                onClick={() => setGridSize(5)}
                title="5x5 Grandmaster Grid (+50% Score)"
                style={gridSize === 5 ? { borderColor: theme.secondary, color: theme.secondary } : {}}
              >
                5 × 5
              </button>
            </div>
          </div>

          {/* Tempo / Difficulty */}
          <div className="setting-group">
            <span className="setting-label">
              <Zap size={12} className="inline-icon" /> Tempo
            </span>
            <div className="pill-group">
              <button
                type="button"
                className={`pill-btn ${difficulty === 'relaxed' ? 'active' : ''}`}
                onClick={() => setDifficulty('relaxed')}
                title="Zen tempo + 3 lives in all modes"
                style={difficulty === 'relaxed' ? { borderColor: '#10b981', color: '#10b981' } : {}}
              >
                <Shield size={11} className="inline-icon" /> Zen
              </button>
              <button
                type="button"
                className={`pill-btn ${difficulty === 'standard' ? 'active' : ''}`}
                onClick={() => setDifficulty('standard')}
                title="Balanced tempo + 1.25x score"
                style={difficulty === 'standard' ? { borderColor: theme.primary, color: theme.primary } : {}}
              >
                Normal
              </button>
              <button
                type="button"
                className={`pill-btn ${difficulty === 'hyper' ? 'active' : ''}`}
                onClick={() => setDifficulty('hyper')}
                title="Hyper speed + 2x score bonus"
                style={difficulty === 'hyper' ? { borderColor: '#f97316', color: '#f97316' } : {}}
              >
                <Flame size={11} className="inline-icon" /> Hyper
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
