import { useState, useEffect } from 'react';
import { useMemoryGame } from './hooks/useMemoryGame';
import GameHeader from './components/GameHeader';
import GameStats from './components/GameStats';
import MemoryGrid from './components/MemoryGrid';
import GameControls from './components/GameControls';
import GameOverlay from './components/GameOverlay';
import NeuralBackground from './components/NeuralBackground';

export default function App() {
  const [showHelp, setShowHelp] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const {
    mode,
    setMode,
    gridSize,
    setGridSize,
    difficulty,
    setDifficulty,
    dailyMode,
    setDailyMode,
    dailyBestToday,
    soundEnabled,
    setSoundEnabled,
    soundVolume,
    setSoundVolume,
    showKeyHints,
    setShowKeyHints,
    soundStyle,
    setSoundStyle,
    cycleSoundStyle,
    theme,
    themeKey,
    themeToast,
    achievementToast,
    selectTheme,
    cycleTheme,
    themes,
    status,
    countdown,
    score,
    highScore,
    highScores,
    career,
    level,
    streak,
    multiplier,
    lives,
    hintAvailable,
    mistakeFlash,
    scorePopup,
    stats,
    roundProgress,
    activeTiles,
    matrixFound,
    matrixMistakes,
    cards,
    blitzDecoyTile,
    blitzStepInfo,
    startGame,
    handleTileClick,
    replaySequence,
    togglePause,
    resetGame,
    resetCareer
  } = useMemoryGame();

  // Global keyboard shortcuts (Space/Enter to start, P/Esc to pause or close modals, H for replay)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (key === 'escape') {
        if (showHelp) {
          setShowHelp(false);
          return;
        }
        if (showProfile) {
          setShowProfile(false);
          return;
        }
        if (status === 'userTurn' || status === 'paused') {
          togglePause();
        }
        return;
      }

      if (showHelp || showProfile) return;

      if ((key === ' ' || key === 'enter') && (status === 'idle' || status === 'gameOver')) {
        const targetTag = e.target?.tagName?.toLowerCase();
        if (targetTag === 'button' || targetTag === 'a' || targetTag === 'input') {
          return;
        }
        e.preventDefault();
        startGame();
        return;
      }

      if (key === 'p' && (status === 'userTurn' || status === 'paused')) {
        e.preventDefault();
        togglePause();
        return;
      }

      if (key === 'h' && status === 'userTurn' && (mode === 'sequence' || mode === 'reverse')) {
        e.preventDefault();
        replaySequence();
        return;
      }

      if (key === 'm') {
        e.preventDefault();
        setSoundEnabled((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showHelp, showProfile, status, mode, startGame, togglePause, replaySequence, setSoundEnabled]);

  const isMistakeActive = mistakeFlash || status === 'gameOver';

  return (
    <div
      className={`app-container bg-state-${status} ${isMistakeActive ? 'screen-shake' : ''}`}
      style={{
        background: theme.bgGradient,
        '--theme-primary': theme.primary,
        '--theme-secondary': theme.secondary,
        '--theme-accent': theme.accent,
        '--theme-glow': theme.glow,
        '--card-bg': theme.cardBg,
        '--grid-bg': theme.gridBg,
        '--modal-bg': theme.modalBg,
        '--backdrop-bg': theme.backdropBg
      }}
    >
      {/* Interactive Neural Synapse & Echo Ripple Canvas */}
      <NeuralBackground
        theme={theme}
        status={status}
        streak={streak}
        multiplier={multiplier}
        activeTiles={activeTiles}
        gridSize={gridSize}
        mistakeFlash={mistakeFlash}
      />

      {/* Dynamic Ambient Background Aura & Sonar Rings */}
      <div className="ambient-orb orb-primary" style={{ background: theme.primary }} />
      <div className="ambient-orb orb-secondary" style={{ background: theme.secondary }} />
      <div className="bg-echo-rings" aria-hidden="true">
        <span className="echo-ring ring-1" />
        <span className="echo-ring ring-2" />
      </div>

      {themeToast && (
        <div
          className="theme-toast"
          style={{ borderColor: `${theme.primary}66`, boxShadow: `0 8px 24px ${theme.glow}` }}
        >
          <span className="theme-toast-dot" style={{ background: theme.primary }} />
          {themeToast}
        </div>
      )}

      {achievementToast && (
        <div
          className="achievement-toast"
          style={{ borderColor: '#f59e0b88', boxShadow: '0 10px 30px rgba(245, 158, 11, 0.35)' }}
        >
          <span className="ach-toast-icon">🏆</span>
          <div className="ach-toast-body">
            <span className="ach-toast-kicker">Achievement Unlocked</span>
            <span className="ach-toast-title">{achievementToast.title}</span>
          </div>
        </div>
      )}

      <main className="game-wrapper">
        <GameHeader
          theme={theme}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
          soundStyle={soundStyle}
          onCycleSoundStyle={cycleSoundStyle}
          cycleTheme={cycleTheme}
          onOpenHelp={() => setShowHelp(true)}
          onOpenProfile={() => setShowProfile(true)}
          onReset={resetGame}
          mode={mode}
          dailyMode={dailyMode}
          status={status}
        />

        <GameStats
          score={score}
          highScore={highScore}
          level={level}
          streak={streak}
          multiplier={multiplier}
          lives={lives}
          status={status}
          theme={theme}
          mode={mode}
          difficulty={difficulty}
          roundProgress={roundProgress}
          scorePopup={scorePopup}
        />

        <section className="grid-section" aria-label="Memory Game Board">
          <MemoryGrid
            gridSize={gridSize}
            mode={mode}
            status={status}
            activeTiles={activeTiles}
            matrixFound={matrixFound}
            matrixMistakes={matrixMistakes}
            cards={cards}
            blitzDecoyTile={blitzDecoyTile}
            blitzStepInfo={blitzStepInfo}
            showKeyHints={showKeyHints}
            onTileClick={handleTileClick}
            theme={theme}
          />
        </section>

        <GameControls
          status={status}
          mode={mode}
          setMode={setMode}
          gridSize={gridSize}
          setGridSize={setGridSize}
          difficulty={difficulty}
          setDifficulty={setDifficulty}
          dailyMode={dailyMode}
          setDailyMode={setDailyMode}
          dailyBestToday={dailyBestToday}
          hintAvailable={hintAvailable}
          onStart={startGame}
          onReplaySequence={replaySequence}
          onTogglePause={togglePause}
          onReset={resetGame}
          theme={theme}
        />

        <GameOverlay
          status={status}
          countdown={countdown}
          score={score}
          highScore={highScore}
          highScores={highScores}
          career={career}
          level={level}
          stats={stats}
          mode={mode}
          gridSize={gridSize}
          difficulty={difficulty}
          dailyMode={dailyMode}
          dailyBestToday={dailyBestToday}
          theme={theme}
          themes={themes}
          themeKey={themeKey}
          onSelectTheme={selectTheme}
          soundStyle={soundStyle}
          setSoundStyle={setSoundStyle}
          soundVolume={soundVolume}
          setSoundVolume={setSoundVolume}
          showKeyHints={showKeyHints}
          setShowKeyHints={setShowKeyHints}
          onRestart={startGame}
          onResume={togglePause}
          onQuitToMenu={resetGame}
          onResetCareer={resetCareer}
          onCloseHelp={() => setShowHelp(false)}
          onCloseProfile={() => setShowProfile(false)}
          showHelp={showHelp}
          showProfile={showProfile}
        />
      </main>
    </div>
  );
}
