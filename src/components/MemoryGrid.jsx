import { useEffect, useCallback } from 'react';
import { Check, X } from 'lucide-react';

// Geometric glyphs for tiles (up to 5x5 = 25)
const TILE_GLYPHS = [
  '▲', '◆', '●', '✦', '★',
  '⬡', '◈', '❖', '✺', '■',
  '▼', '◀', '▶', '✷', '✸',
  '⬢', '✧', '◉', '◇', '✚',
  '✖', '✪', '✹', '✴', '❋'
];

// Keyboard key mappings (none overlap with H=hint or P=pause)
const KEY_MAP_3X3 = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const KEY_MAP_3X3_KEYS = ['q', 'w', 'e', 'a', 's', 'd', 'z', 'x', 'c'];
const KEY_MAP_4X4 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'q', 'w', 'e', 'r', 't', 'y'];
const KEY_MAP_5X5 = [
  '1', '2', '3', '4', '5',
  '6', '7', '8', '9', '0',
  'q', 'w', 'e', 'r', 't',
  'a', 's', 'd', 'f', 'g',
  'z', 'x', 'c', 'v', 'b'
];

// Distinct vibrant tile hues for harmonious visual echo (25 hues)
const TILE_HUES = [
  '#ec4899', '#8b5cf6', '#3b82f6', '#06b6d4', '#10b981',
  '#84cc16', '#f59e0b', '#f97316', '#d946ef', '#6366f1',
  '#14b8a6', '#eab308', '#ef4444', '#a855f7', '#0ea5e9',
  '#22c55e', '#fb7185', '#38bdf8', '#c084fc', '#2dd4bf',
  '#facc15', '#fb923c', '#818cf8', '#34d399', '#f472b6'
];

export default function MemoryGrid({
  gridSize,
  mode,
  status,
  activeTiles,
  matrixFound,
  matrixMistakes,
  cards,
  blitzDecoyTile,
  blitzStepInfo,
  showKeyHints = true,
  onTileClick,
  theme
}) {
  const totalTiles = gridSize * gridSize;

  // Handle keyboard inputs for tile triggers
  const handleKeyDown = useCallback((e) => {
    if (status !== 'userTurn') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.toLowerCase();

    if (gridSize === 3) {
      const numIdx = KEY_MAP_3X3.indexOf(key);
      if (numIdx !== -1) {
        onTileClick(numIdx);
        return;
      }
      const charIdx = KEY_MAP_3X3_KEYS.indexOf(key);
      if (charIdx !== -1) {
        onTileClick(charIdx);
        return;
      }
    } else if (gridSize === 4) {
      const idx = KEY_MAP_4X4.indexOf(key);
      if (idx !== -1 && idx < 16) {
        onTileClick(idx);
      }
    } else if (gridSize === 5) {
      const idx = KEY_MAP_5X5.indexOf(key);
      if (idx !== -1 && idx < 25) {
        onTileClick(idx);
      }
    }
  }, [status, gridSize, onTileClick]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const getKeyLabel = (index) => {
    if (gridSize === 3) {
      return `${index + 1}`;
    }
    if (gridSize === 5) {
      return KEY_MAP_5X5[index]?.toUpperCase() || '';
    }
    return KEY_MAP_4X4[index]?.toUpperCase() || '';
  };

  // Render Match Mode (3D Card Flip)
  if (mode === 'match' && cards && cards.length === totalTiles) {
    return (
      <div
        key={`${mode}-${gridSize}`}
        className={`memory-grid grid-${gridSize}x${gridSize} match-grid grid-status-${status}`}
        style={{
          '--grid-cols': gridSize,
          '--theme-primary': theme.primary
        }}
      >
        {cards.map((card, index) => {
          const isFlipped = card.isFlipped || card.isMatched;
          const cardHue = card.pairId >= 0 ? TILE_HUES[card.pairId % TILE_HUES.length] : theme.primary;
          const row = Math.floor(index / gridSize);
          const col = index % gridSize;

          return (
            <button
              key={card.id || index}
              type="button"
              className={`memory-tile card-tile tile-enter ${isFlipped ? 'flipped' : ''} ${card.isMatched ? 'matched' : ''}`}
              onClick={() => onTileClick(index)}
              disabled={status !== 'userTurn' || card.isMatched || card.isFlipped}
              aria-label={card.pairId === -1 ? 'Bonus Wild Card' : `Card ${index + 1}`}
              style={{
                '--card-hue': cardHue,
                '--enter-delay': `${(row + col) * 32}ms`,
                boxShadow: isFlipped ? `0 0 18px ${cardHue}60` : 'none'
              }}
            >
              <div className="card-inner">
                <div className="card-front">
                  <span className="card-back-pattern">◈</span>
                  {showKeyHints && <span className="tile-key-hint">{getKeyLabel(index)}</span>}
                </div>
                <div
                  className="card-back"
                  style={{
                    background: card.isMatched ? `${cardHue}25` : `${cardHue}15`,
                    borderColor: cardHue
                  }}
                >
                  <span className="card-symbol" style={{ color: cardHue }}>
                    {card.value}
                  </span>
                  {card.isMatched && (
                    <span className="matched-badge" style={{ background: cardHue }}>
                      <Check size={12} color="#fff" />
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  // Render Sequence, Reverse & Matrix Modes
  return (
    <div
      key={`${mode}-${gridSize}`}
      className={`memory-grid grid-${gridSize}x${gridSize} grid-status-${status}`}
      style={{
        '--grid-cols': gridSize,
        '--theme-primary': theme.primary
      }}
    >
      {[...Array(totalTiles)].map((_, index) => {
        const isActive = activeTiles.includes(index);
        const tileHue = TILE_HUES[index % TILE_HUES.length];
        const glyph = TILE_GLYPHS[index % TILE_GLYPHS.length];
        const row = Math.floor(index / gridSize);
        const col = index % gridSize;

        const isMatrixFound = mode === 'matrix' && matrixFound?.has(index);
        const isMatrixMistake = mode === 'matrix' && matrixMistakes?.has(index);
        const isBlitzDecoy = mode === 'blitz' && blitzDecoyTile === index;

        let dynamicStyle = {
          '--tile-hue': tileHue,
          '--enter-delay': `${(row + col) * 32}ms`
        };

        if (isBlitzDecoy) {
          dynamicStyle = {
            ...dynamicStyle,
            backgroundColor: 'rgba(239, 68, 68, 0.36)',
            borderColor: '#ef4444',
            boxShadow: '0 0 26px rgba(239, 68, 68, 0.75)',
            transform: 'scale(0.98)'
          };
        } else if (isActive) {
          dynamicStyle = {
            ...dynamicStyle,
            backgroundColor: tileHue,
            borderColor: '#ffffff',
            boxShadow: `0 0 30px ${tileHue}, 0 0 60px ${tileHue}80`,
            transform: 'scale(0.96)'
          };
        } else if (isMatrixFound) {
          dynamicStyle = {
            ...dynamicStyle,
            backgroundColor: `${tileHue}30`,
            borderColor: tileHue,
            boxShadow: `0 0 20px ${tileHue}50`
          };
        } else if (isMatrixMistake) {
          dynamicStyle = {
            ...dynamicStyle,
            backgroundColor: 'rgba(239, 68, 68, 0.3)',
            borderColor: '#ef4444',
            boxShadow: '0 0 20px rgba(239, 68, 68, 0.6)'
          };
        }

        return (
          <button
            key={index}
            type="button"
            className={`memory-tile tile-enter ${isActive ? 'tile-active' : ''} ${isMatrixFound ? 'tile-found' : ''} ${isMatrixMistake ? 'tile-mistake' : ''} ${isBlitzDecoy ? 'tile-decoy' : ''}`}
            onClick={() => onTileClick(index)}
            disabled={status !== 'userTurn' || isMatrixFound || isMatrixMistake}
            style={dynamicStyle}
            aria-label={isBlitzDecoy ? `Decoy Trap Tile ${index + 1}` : `Tile ${index + 1}`}
          >
            <div className="tile-ambient-glow" style={{ background: isBlitzDecoy ? '#ef4444' : tileHue }} />

            <div className="tile-content">
              <span className="tile-glyph" style={{ color: isActive ? '#fff' : isBlitzDecoy ? '#fca5a5' : tileHue }}>
                {isMatrixFound ? (
                  <Check size={26} color={tileHue} strokeWidth={3} />
                ) : isMatrixMistake || isBlitzDecoy ? (
                  <X size={26} color="#ef4444" strokeWidth={3} />
                ) : (
                  glyph
                )}
              </span>
              <span className="tile-key-hint" style={showKeyHints ? undefined : { display: 'none' }}>
                {getKeyLabel(index)}
              </span>
            </div>

            {mode === 'blitz' && status === 'userTurn' && (isActive || isBlitzDecoy) && blitzStepInfo && (
              <div
                key={blitzStepInfo.key}
                className="blitz-timer-bar"
                style={{
                  '--blitz-ms': `${blitzStepInfo.windowMs}ms`,
                  background: isBlitzDecoy ? '#ef4444' : '#ffffff'
                }}
              />
            )}

            {isActive && (
              <>
                <div className="tile-ripple" style={{ borderColor: tileHue }} />
                <div className="tile-ripple tile-ripple-outer" style={{ borderColor: '#ffffff' }} />
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
