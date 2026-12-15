import { Trophy, Flame, Zap, Heart, Target, Layers, ArrowLeftRight } from 'lucide-react';

export default function GameStats({
  score,
  highScore,
  level,
  streak,
  multiplier,
  lives,
  status,
  theme,
  mode,
  difficulty,
  roundProgress,
  scorePopup
}) {
  const getStatusText = () => {
    switch (status) {
      case 'idle':
        return 'Ready to Train';
      case 'countdown':
        return 'Focus Your Mind...';
      case 'demonstrating':
        if (mode === 'match') return 'Memorize Pairs!';
        if (mode === 'reverse') return 'Observe (Reverse Next)';
        return 'Observe Echo';
      case 'userTurn':
        if (mode === 'reverse') return 'Echo Backward!';
        if (mode === 'match') return 'Match All Pairs!';
        if (mode === 'blitz') return 'Tap Targets! Avoid ✕';
        return 'Your Turn: Echo!';
      case 'roundSuccess':
        return 'Perfect Recall! +Level';
      case 'gameOver':
        return 'Memory Disrupted';
      case 'paused':
        return 'Paused';
      default:
        return 'EchoMind';
    }
  };

  const showLives = mode === 'matrix' || mode === 'match' || mode === 'blitz' || difficulty === 'relaxed';
  const showProgress =
    (status === 'userTurn' || status === 'roundSuccess' || status === 'demonstrating') &&
    roundProgress?.total > 0;
  const progressPct = showProgress
    ? Math.min(100, Math.round((roundProgress.current / roundProgress.total) * 100))
    : 0;

  const showStepDots =
    showProgress &&
    (mode === 'sequence' || mode === 'reverse') &&
    roundProgress.total <= 12 &&
    status === 'userTurn';

  return (
    <div className="stats-container">
      {/* Sleek Integrated Status Bar */}
      <div
        className={`status-banner status-${status}`}
        style={{
          borderColor: status === 'userTurn' ? theme.primary : `${theme.secondary}30`,
          boxShadow: status === 'userTurn' ? `0 0 16px ${theme.glow}` : 'none'
        }}
      >
        <div className="status-main-row">
          <div className="status-indicator">
            <span
              className="status-dot"
              style={{ background: status === 'userTurn' ? theme.secondary : theme.primary }}
            />
            {mode === 'reverse' && status === 'userTurn' && (
              <ArrowLeftRight size={13} color={theme.accent} className="reverse-icon" />
            )}
            <span className="status-label">{getStatusText()}</span>
          </div>

          <div className="status-right-pills">
            {showProgress && (
              <span className="progress-pill">
                {roundProgress.current}/{roundProgress.total}
              </span>
            )}

            {difficulty === 'hyper' && (
              <span className="hyper-pill" title="Hyper Tempo: 2x Score">
                2×
              </span>
            )}

            {multiplier > 1 && (
              <span
                className="multiplier-pill pulse-glow"
                style={{ background: theme.accent, color: '#fff' }}
              >
                <Zap size={10} className="inline-icon" /> {multiplier}x{' '}
                {multiplier >= 4 ? 'Fever' : multiplier === 3 ? 'Surge' : 'Flow'}
              </span>
            )}

            {showLives && (
              <div className="status-lives" aria-label={`${lives} lives remaining`}>
                {[...Array(3)].map((_, i) => (
                  <Heart
                    key={i}
                    size={13}
                    fill={i < lives ? '#ef4444' : 'transparent'}
                    color={i < lives ? '#ef4444' : '#6b7280'}
                    className={i < lives ? 'heart-active' : 'heart-empty'}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {showStepDots ? (
          <div className="status-step-dots" aria-hidden="true">
            {[...Array(roundProgress.total)].map((_, idx) => (
              <span
                key={idx}
                className={`step-dot ${idx < roundProgress.current ? 'filled' : idx === roundProgress.current ? 'next' : ''}`}
                style={
                  idx < roundProgress.current
                    ? { background: theme.secondary, boxShadow: `0 0 6px ${theme.secondary}` }
                    : idx === roundProgress.current
                      ? { borderColor: theme.primary }
                      : {}
                }
              />
            ))}
          </div>
        ) : showProgress && (
          <div className="status-progress-track">
            <div
              className="status-progress-fill"
              style={{
                width: `${progressPct}%`,
                background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`
              }}
            />
          </div>
        )}
      </div>

      {/* 4-Item Compact Stats Bar */}
      <div className="stats-grid">
        <div className="stat-card score-stat-card">
          {scorePopup && (
            <span
              key={scorePopup.id}
              className="floating-score-pill"
              style={{
                color: scorePopup.isSpeedBonus ? '#fbbf24' : theme.secondary,
                textShadow: `0 0 12px ${theme.glow}`
              }}
            >
              +{scorePopup.points}{scorePopup.isSpeedBonus ? ' ⚡' : ''}
            </span>
          )}
          <div className="stat-top">
            <Target size={13} color={theme.primary} />
            <span className="stat-name">Score</span>
          </div>
          <div key={score} className="stat-value primary-val stat-pop">
            {score.toLocaleString()}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <Trophy size={13} color="#f59e0b" />
            <span className="stat-name">Best</span>
          </div>
          <div className="stat-value">{highScore.toLocaleString()}</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <Layers size={13} color={theme.secondary} />
            <span className="stat-name">Level</span>
          </div>
          <div key={level} className="stat-value level-val stat-pop" style={{ color: theme.secondary }}>
            {level}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <Flame size={13} color="#f97316" />
            <span className="stat-name">Streak</span>
          </div>
          <div
            key={streak}
            className={`stat-value streak-val ${streak > 0 ? 'stat-pop' : ''}`}
            style={{ color: streak > 2 ? '#f97316' : 'inherit' }}
          >
            {streak}
          </div>
        </div>
      </div>
    </div>
  );
}
