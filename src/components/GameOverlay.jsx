import { useState } from 'react';
import {
  Trophy,
  RotateCcw,
  X,
  Target,
  Zap,
  Award,
  Flame,
  Play,
  HelpCircle,
  Home,
  Sparkles,
  Trash2,
  Share2,
  Check,
  Clock,
  Volume2,
  Keyboard
} from 'lucide-react';
import { getNeuralRank, ACHIEVEMENTS, SOUND_STYLES } from '../hooks/useMemoryGame';

const MODE_LABELS = {
  sequence: 'Sequence',
  reverse: 'Reverse',
  matrix: 'Matrix',
  match: 'Pairs',
  blitz: 'Blitz'
};

function ProfileModal({
  career,
  highScores,
  mode,
  theme,
  themes,
  themeKey,
  onSelectTheme,
  soundStyle,
  setSoundStyle,
  soundVolume,
  setSoundVolume,
  showKeyHints,
  setShowKeyHints,
  onResetCareer,
  onCloseProfile
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const { current: rank, next: nextRank } = getNeuralRank(career.totalScore);
  const rankProgress = nextRank
    ? Math.min(
        100,
        Math.round(
          ((career.totalScore - rank.minScore) / (nextRank.minScore - rank.minScore)) * 100
        )
      )
    : 100;
  const unlockedSet = new Set(career.unlockedAchievements || []);
  const recentRuns = career.recentRuns || [];

  return (
    <div className="overlay-backdrop" onClick={onCloseProfile}>
      <div className="overlay-modal profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Trophy size={20} color="#f59e0b" />
            <h2>Neural Records</h2>
          </div>
          <button
            type="button"
            className="close-btn"
            onClick={onCloseProfile}
            aria-label="Close Records"
          >
            <X size={20} />
          </button>
        </div>

        {/* Profile Sub-Tabs */}
        <div className="profile-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            className={`profile-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
            style={activeTab === 'overview' ? { background: theme.primary, color: '#fff' } : {}}
          >
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'history'}
            className={`profile-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
            style={activeTab === 'history' ? { background: theme.primary, color: '#fff' } : {}}
          >
            Recent Runs ({recentRuns.length})
          </button>
        </div>

        {activeTab === 'overview' ? (
          <>
            {/* Rank Spotlight */}
            <div className="rank-card" style={{ borderColor: `${rank.color}55` }}>
              <div className="rank-top">
                <div className="rank-badge-row">
                  <Sparkles size={15} color={rank.color} />
                  <span className="rank-name" style={{ color: rank.color }}>{rank.name}</span>
                </div>
                <div className="rank-right-meta">
                  {(career.dailyStreak || 0) > 0 && (
                    <span className="daily-streak-pill" title="Daily Training Streak">
                      <Flame size={11} color="#f97316" /> {career.dailyStreak}d
                    </span>
                  )}
                  <span className="rank-total">{career.totalScore.toLocaleString()} XP</span>
                </div>
              </div>
              <div className="rank-progress-track">
                <div
                  className="rank-progress-fill"
                  style={{ width: `${rankProgress}%`, background: rank.color }}
                />
              </div>
              <div className="rank-sub">
                {nextRank
                  ? `${(nextRank.minScore - career.totalScore).toLocaleString()} XP to ${nextRank.name}`
                  : 'Maximum Neural Rank Achieved!'}
              </div>
            </div>

            {/* Direct Theme Swatches */}
            <div className="theme-swatches-row">
              <span className="swatch-label">Theme</span>
              <div className="theme-swatches">
                {themes && Object.values(themes).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`theme-swatch-btn ${t.id === themeKey ? 'active' : ''}`}
                    onClick={() => onSelectTheme(t.id)}
                    title={t.name}
                    aria-label={`Select ${t.name} theme`}
                    style={{
                      background: `linear-gradient(135deg, ${t.primary}, ${t.secondary})`,
                      borderColor: t.id === themeKey ? '#fff' : 'transparent'
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Audio & Board Preferences */}
            <div className="prefs-card">
              <div className="pref-row">
                <span className="pref-label">
                  <Volume2 size={12} /> Sound
                </span>
                <div className="pref-pills">
                  {Object.values(SOUND_STYLES).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      className={`pref-pill-btn ${soundStyle === st.id ? 'active' : ''}`}
                      onClick={() => setSoundStyle(st.id)}
                      style={soundStyle === st.id ? { borderColor: theme.primary, color: theme.primary } : {}}
                    >
                      {st.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pref-row">
                <span className="pref-label">Volume</span>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={Math.round((soundVolume ?? 0.85) * 100)}
                  onChange={(e) => setSoundVolume(parseInt(e.target.value, 10) / 100)}
                  className="volume-slider"
                  aria-label="Master Volume"
                  style={{ accentColor: theme.primary }}
                />
                <span className="volume-pct">{Math.round((soundVolume ?? 0.85) * 100)}%</span>
              </div>

              <div className="pref-row">
                <span className="pref-label">
                  <Keyboard size={12} /> Key Hints
                </span>
                <button
                  type="button"
                  className={`pref-toggle-btn ${showKeyHints ? 'on' : ''}`}
                  onClick={() => setShowKeyHints(!showKeyHints)}
                  style={showKeyHints ? { borderColor: theme.secondary, color: theme.secondary } : {}}
                >
                  {showKeyHints ? 'Visible' : 'Hidden'}
                </button>
              </div>
            </div>

            {/* Per-Mode High Scores */}
            <div className="mode-records-grid">
              {Object.keys(MODE_LABELS).map((m) => (
                <div key={m} className={`mode-record-card ${m === mode ? 'active-mode-record' : ''}`}>
                  <span className="mode-record-title">{MODE_LABELS[m]}</span>
                  <span className="mode-record-score" style={{ color: theme.primary }}>
                    {(highScores?.[m] || 0).toLocaleString()}
                  </span>
                  <span className="mode-record-lvl">
                    Best Lv. {career.bestLevels?.[m] || 0}
                  </span>
                </div>
              ))}
            </div>

            {/* Career Totals */}
            <div className="modal-stats-matrix three-col">
              <div className="mini-stat stacked">
                <span className="mini-stat-label">Games</span>
                <span className="mini-stat-val">{career.gamesPlayed}</span>
              </div>
              <div className="mini-stat stacked">
                <span className="mini-stat-label">Rounds</span>
                <span className="mini-stat-val">{career.totalRounds}</span>
              </div>
              <div className="mini-stat stacked">
                <span className="mini-stat-label">Best Streak</span>
                <span className="mini-stat-val">{career.bestStreak}</span>
              </div>
            </div>

            {/* Achievements Showcase */}
            <div className="achievements-section">
              <div className="achievements-header">
                <span>Achievements</span>
                <span className="ach-count">{unlockedSet.size}/{ACHIEVEMENTS.length}</span>
              </div>
              <div className="achievements-grid">
                {ACHIEVEMENTS.map((ach) => {
                  const isUnlocked = unlockedSet.has(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className={`ach-card ${isUnlocked ? 'unlocked' : 'locked'}`}
                      title={ach.desc}
                      style={isUnlocked ? { borderColor: `${theme.primary}60` } : {}}
                    >
                      <Award size={13} color={isUnlocked ? '#f59e0b' : '#64748b'} />
                      <div className="ach-text">
                        <span className="ach-title">{ach.title}</span>
                        <span className="ach-desc">{ach.desc}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="recent-runs-list">
            {recentRuns.length === 0 ? (
              <div className="empty-history">
                No completed runs yet. Finish a game to log your neural history!
              </div>
            ) : (
              recentRuns.map((run) => (
                <div key={run.id} className="run-history-row">
                  <div className="run-row-left">
                    <div className="run-row-title">
                      <span>{MODE_LABELS[run.mode] || run.mode}</span>
                      <span className="run-meta-tag">{run.gridSize}×{run.gridSize}</span>
                      {run.daily && <span className="run-daily-tag">DAILY</span>}
                    </div>
                    <span className="run-row-sub">
                      Lv.{run.level} · {run.accuracy}% acc · {run.maxStreak} streak
                    </span>
                  </div>
                  <div className="run-row-score" style={{ color: theme.primary }}>
                    {run.score.toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        <div className="modal-buttons">
          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-secondary btn-danger-ghost"
              onClick={() => setConfirmReset(true)}
            >
              <Trash2 size={14} /> Reset Records
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                onResetCareer();
                setConfirmReset(false);
              }}
            >
              Confirm Wipe All?
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            style={{ background: theme.primary }}
            onClick={onCloseProfile}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function GameOverModal({
  score,
  highScore,
  level,
  stats,
  mode,
  gridSize,
  difficulty,
  dailyMode,
  dailyBestToday,
  theme,
  onRestart,
  onQuitToMenu
}) {
  const [copied, setCopied] = useState(false);

  const isNewRecord = score > 0 && score >= highScore;
  const accuracy = stats.totalClicks > 0
    ? Math.round((stats.correctClicks / stats.totalClicks) * 100)
    : 100;
  const avgRoundSec = stats.roundsCompleted > 0 && stats.totalResponseMs > 0
    ? `${(stats.totalResponseMs / stats.roundsCompleted / 1000).toFixed(1)}s`
    : '—';

  const handleShare = async () => {
    const modeName = MODE_LABELS[mode] || 'Memory';
    const diffLabel = difficulty === 'relaxed' ? 'Zen' : difficulty === 'hyper' ? 'Hyper' : 'Normal';
    const dailyTag = dailyMode ? ' [Daily]' : '';
    const text = `EchoMind${dailyTag} | ${modeName} (${gridSize}x${gridSize} · ${diffLabel}) | Lv.${level} | Score: ${score.toLocaleString()} | Accuracy: ${accuracy}% | Max Streak: ${stats.maxStreak}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // Clipboard fallback no-op
    }
  };

  return (
    <div className="overlay-backdrop">
      <div className="overlay-modal game-over-modal">
        {isNewRecord && (
          <div className="new-record-badge pulse-glow" style={{ background: theme.accent }}>
            <Award size={15} /> NEW {MODE_LABELS[mode]?.toUpperCase()} RECORD!
          </div>
        )}

        <h2 className="modal-heading">Mind Disrupted</h2>
        <p className="modal-sub">
          {MODE_LABELS[mode]} neural sync lost at Level {level}
        </p>

        <div className="score-spotlight" style={{ borderColor: theme.primary }}>
          <span className="spotlight-label">
            {dailyMode ? 'Daily Challenge Score' : 'Final Score'}
          </span>
          <span className="spotlight-value" style={{ color: theme.primary }}>
            {score.toLocaleString()}
          </span>
          {dailyMode && dailyBestToday > 0 && (
            <span className="daily-best-sub">
              Today&apos;s Daily Best: {dailyBestToday.toLocaleString()}
            </span>
          )}
        </div>

        <div className="modal-stats-matrix">
          <div className="mini-stat">
            <span className="mini-stat-label">
              <Trophy size={14} color="#f59e0b" /> Best
            </span>
            <span className="mini-stat-val">{highScore.toLocaleString()}</span>
          </div>

          <div className="mini-stat">
            <span className="mini-stat-label">
              <Target size={14} color="#06b6d4" /> Accuracy
            </span>
            <span className="mini-stat-val">{accuracy}%</span>
          </div>

          <div className="mini-stat">
            <span className="mini-stat-label">
              <Flame size={14} color="#f97316" /> Max Streak
            </span>
            <span className="mini-stat-val">{stats.maxStreak}</span>
          </div>

          <div className="mini-stat">
            <span className="mini-stat-label">
              <Clock size={14} color="#38bdf8" /> Avg Speed
            </span>
            <span className="mini-stat-val">{avgRoundSec}</span>
          </div>

          <div className="mini-stat">
            <span className="mini-stat-label">
              <Zap size={14} color="#8b5cf6" /> Rounds
            </span>
            <span className="mini-stat-val">{stats.roundsCompleted}</span>
          </div>

          <div className="mini-stat">
            <span className="mini-stat-label">
              <Award size={14} color="#10b981" /> Grid
            </span>
            <span className="mini-stat-val">{gridSize}×{gridSize}</span>
          </div>
        </div>

        <div className="modal-buttons-stack">
          <button
            type="button"
            className="btn btn-primary retry-btn pulse-glow"
            onClick={onRestart}
            style={{
              background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
              boxShadow: `0 0 20px ${theme.glow}`
            }}
          >
            <RotateCcw size={17} /> Re-Synchronize (Play Again)
          </button>
          <div className="modal-buttons">
            <button
              type="button"
              className="btn btn-secondary menu-return-btn"
              onClick={handleShare}
            >
              {copied ? <Check size={15} color="#10b981" /> : <Share2 size={15} />}
              <span>{copied ? 'Copied!' : 'Share Score'}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary menu-return-btn"
              onClick={onQuitToMenu}
            >
              <Home size={15} /> Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GameOverlay({
  status,
  countdown,
  score,
  highScore,
  highScores,
  career,
  level,
  stats,
  mode,
  gridSize,
  difficulty,
  dailyMode,
  dailyBestToday,
  theme,
  themes,
  themeKey,
  onSelectTheme,
  soundStyle,
  setSoundStyle,
  soundVolume,
  setSoundVolume,
  showKeyHints,
  setShowKeyHints,
  onRestart,
  onResume,
  onQuitToMenu,
  onResetCareer,
  onCloseHelp,
  onCloseProfile,
  showHelp,
  showProfile
}) {

  // Render Help Modal
  if (showHelp) {
    return (
      <div className="overlay-backdrop" onClick={onCloseHelp}>
        <div className="overlay-modal help-modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div className="modal-title-row">
              <HelpCircle size={20} color={theme.primary} />
              <h2>How to Play EchoMind</h2>
            </div>
            <button type="button" className="close-btn" onClick={onCloseHelp} aria-label="Close Help">
              <X size={20} />
            </button>
          </div>

          <div className="help-content">
            <div className="help-section">
              <h3 style={{ color: theme.primary }}>1. Sequence Echo</h3>
              <p>
                Observe the glowing sonic tiles and repeat them in exact chronological order. Every 3 levels restores your Replay hint.
              </p>
            </div>

            <div className="help-section">
              <h3 style={{ color: '#f43f5e' }}>2. Reverse Echo</h3>
              <p>
                Watch the sequence carefully, then tap the tiles in <strong>reverse order</strong> from last to first. Rewards +35% higher points!
              </p>
            </div>

            <div className="help-section">
              <h3 style={{ color: theme.secondary }}>3. Spatial Matrix</h3>
              <p>
                A cluster of tiles flashes briefly. Memorize their positions and tap all targets without triggering error tiles.
              </p>
            </div>

            <div className="help-section">
              <h3 style={{ color: '#f59e0b' }}>4. Pairs Match &amp; 5. Neural Blitz</h3>
              <p>
                In <strong>Pairs</strong>, memorize the board reveal and match symbol pairs. In <strong>Blitz</strong>, tap glowing targets before they vanish while avoiding red <strong>✕</strong> traps! Clear rounds fast for a <strong>+25% ⚡ Speed Bonus</strong>.
              </p>
            </div>

            <div className="help-section shortcut-section">
              <h4>Keyboard Shortcuts</h4>
              <div className="shortcut-tags">
                <span className="kbd-badge">1–9</span>
                <span className="kbd-badge">QWE / ASD / ZXC</span>
                <span className="kbd-desc">Tiles</span>
                <span className="kbd-badge">H</span>
                <span className="kbd-desc">Replay</span>
                <span className="kbd-badge">P / Esc</span>
                <span className="kbd-desc">Pause</span>
                <span className="kbd-badge">M</span>
                <span className="kbd-desc">Mute</span>
                <span className="kbd-badge">Space</span>
                <span className="kbd-desc">Start</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary modal-action-btn"
            onClick={onCloseHelp}
            style={{ background: theme.primary }}
          >
            Got It, Let&apos;s Train!
          </button>
        </div>
      </div>
    );
  }

  // Render Career / Neural Profile Modal
  if (showProfile) {
    return (
      <ProfileModal
        career={career}
        highScores={highScores}
        mode={mode}
        theme={theme}
        themes={themes}
        themeKey={themeKey}
        onSelectTheme={onSelectTheme}
        soundStyle={soundStyle}
        setSoundStyle={setSoundStyle}
        soundVolume={soundVolume}
        setSoundVolume={setSoundVolume}
        showKeyHints={showKeyHints}
        setShowKeyHints={setShowKeyHints}
        onResetCareer={onResetCareer}
        onCloseProfile={onCloseProfile}
      />
    );
  }

  // Render Countdown
  if (status === 'countdown') {
    return (
      <div className="overlay-backdrop countdown-backdrop">
        <div
          className="countdown-ring"
          style={{ borderColor: theme.primary, boxShadow: `0 0 50px ${theme.glow}` }}
        >
          <span key={countdown} className="countdown-number" style={{ color: theme.primary }}>
            {countdown > 0 ? countdown : 'ECHO!'}
          </span>
        </div>
      </div>
    );
  }

  // Render Paused
  if (status === 'paused') {
    return (
      <div className="overlay-backdrop">
        <div className="overlay-modal pause-modal">
          <h2>Game Paused</h2>
          <p>Take a breath and steady your focus.</p>
          <div className="modal-buttons">
            <button
              type="button"
              className="btn btn-primary"
              onClick={onResume}
              style={{ background: theme.primary }}
            >
              <Play size={17} fill="currentColor" /> Resume
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onRestart}
            >
              <RotateCcw size={17} /> Restart
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary menu-return-btn"
            onClick={onQuitToMenu}
          >
            <Home size={15} /> Change Mode / Menu
          </button>
        </div>
      </div>
    );
  }

  // Render Game Over
  if (status === 'gameOver') {
    return (
      <GameOverModal
        score={score}
        highScore={highScore}
        level={level}
        stats={stats}
        mode={mode}
        gridSize={gridSize}
        difficulty={difficulty}
        dailyMode={dailyMode}
        dailyBestToday={dailyBestToday}
        theme={theme}
        onRestart={onRestart}
        onQuitToMenu={onQuitToMenu}
      />
    );
  }

  return null;
}
