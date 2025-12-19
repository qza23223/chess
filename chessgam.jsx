import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Settings, RefreshCw, Trophy, ChevronLeft, ChevronRight, User, Cpu, BookOpen, X, GraduationCap, Lightbulb, Snowflake, LayoutGrid } from 'lucide-react';

/**
 * CHESS CONSTANTS & LOGIC DATA
 * Separated from visual assets to allow theme switching
 */
const PIECE_LOGIC = {
  wP: { type: 'p', color: 'w', value: 10 },
  wN: { type: 'n', color: 'w', value: 30 },
  wB: { type: 'b', color: 'w', value: 30 },
  wR: { type: 'r', color: 'w', value: 50 },
  wQ: { type: 'q', color: 'w', value: 90 },
  wK: { type: 'k', color: 'w', value: 900 },
  bP: { type: 'p', color: 'b', value: 10 },
  bN: { type: 'n', color: 'b', value: 30 },
  bB: { type: 'b', color: 'b', value: 30 },
  bR: { type: 'r', color: 'b', value: 50 },
  bQ: { type: 'q', color: 'b', value: 90 },
  bK: { type: 'k', color: 'b', value: 900 },
};

const THEME_PACKS = {
  christmas: {
    wP: { icon: '⛄', name: 'Snowman' },
    wN: { icon: '🦌', name: 'Reindeer' },
    wB: { icon: '🎄', name: 'Tree' },
    wR: { icon: '🎁', name: 'Present' },
    wQ: { icon: '🤶', name: 'Mrs. Claus' },
    wK: { icon: '🎅', name: 'Santa' },
    bP: { icon: '🍪', name: 'Cookie' },
    bN: { icon: '🐎', name: 'Rocking Horse' },
    bB: { icon: '🍭', name: 'Candy' },
    bR: { icon: '🏰', name: 'Factory' },
    bQ: { icon: '🧚', name: 'Fairy' },
    bK: { icon: '💂', name: 'Nutcracker' },
  },
  classic: {
    wP: { icon: '♙', name: 'Pawn' },
    wN: { icon: '♘', name: 'Knight' },
    wB: { icon: '♗', name: 'Bishop' },
    wR: { icon: '♖', name: 'Rook' },
    wQ: { icon: '♕', name: 'Queen' },
    wK: { icon: '♔', name: 'King' },
    bP: { icon: '♟', name: 'Pawn' },
    bN: { icon: '♞', name: 'Knight' },
    bB: { icon: '♝', name: 'Bishop' },
    bR: { icon: '♜', name: 'Rook' },
    bQ: { icon: '♛', name: 'Queen' },
    bK: { icon: '♚', name: 'King' },
  }
};

const THEME_STYLES = {
  christmas: {
    appBg: "bg-red-950",
    textMain: "text-slate-100",
    textAccent: "text-yellow-400",
    panelBg: "bg-red-900/50",
    panelBorder: "border-red-800",
    boardBorder: "border-yellow-600",
    squareLight: "bg-red-50",
    squareDark: "bg-green-700",
    highlight: "ring-yellow-400",
    validMove: "bg-green-900/30",
    buttonPrimary: "bg-green-600 hover:bg-green-500 text-white",
    buttonSecondary: "bg-red-900 hover:bg-red-800 border-red-800 text-red-200",
    coachIconBg: "bg-red-600",
    coachText: "text-yellow-400",
    coordText: "text-red-300",
    aiIndicatorActive: "bg-green-400",
    pieceWhite: "text-black drop-shadow-sm", // Emojis have their own colors usually, but this helps fallback
    pieceBlack: "text-black drop-shadow-sm"
  },
  classic: {
    appBg: "bg-slate-900",
    textMain: "text-slate-200",
    textAccent: "text-indigo-400",
    panelBg: "bg-slate-800",
    panelBorder: "border-slate-700",
    boardBorder: "border-slate-600",
    squareLight: "bg-slate-300",
    squareDark: "bg-slate-600",
    highlight: "ring-indigo-400",
    validMove: "bg-slate-900/20",
    buttonPrimary: "bg-indigo-600 hover:bg-indigo-500 text-white",
    buttonSecondary: "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300",
    coachIconBg: "bg-indigo-600",
    coachText: "text-indigo-300",
    coordText: "text-slate-500",
    aiIndicatorActive: "bg-indigo-400",
    pieceWhite: "text-white drop-shadow-md",
    pieceBlack: "text-slate-900 drop-shadow-md"
  }
};

// Simplified Piece-Square Tables for positional evaluation
const PSQT = {
  p: [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5,  5, 10, 25, 25, 10,  5,  5],
    [0,  0,  0, 20, 20,  0,  0,  0],
    [5, -5,-10,  0,  0,-10, -5,  5],
    [5, 10, 10,-20,-20, 10, 10,  5],
    [0,  0,  0,  0,  0,  0,  0,  0]
  ],
  n: [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 10, 15, 15, 10,  0,-30],
    [-30,  5, 15, 20, 20, 15,  5,-30],
    [-30,  0, 15, 20, 20, 15,  0,-30],
    [-30,  5, 10, 15, 15, 10,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50]
  ],
  b: [
    [-20,-10,-10,-10,-10,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5, 10, 10,  5,  0,-10],
    [-10,  5,  5, 10, 10,  5,  5,-10],
    [-10,  0, 10, 10, 10, 10,  0,-10],
    [-10, 10, 10, 10, 10, 10, 10,-10],
    [-10,  5,  0,  0,  0,  0,  5,-10],
    [-20,-10,-10,-10,-10,-10,-10,-20]
  ],
  r: [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [5, 10, 10, 10, 10, 10, 10,  5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [0,  0,  0,  5,  5,  0,  0,  0]
  ],
  q: [
    [-20,-10,-10, -5, -5,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5,  5,  5,  5,  0,-10],
    [-5,  0,  5,  5,  5,  5,  0, -5],
    [0,  0,  5,  5,  5,  5,  0, -5],
    [-10,  5,  5,  5,  5,  5,  0,-10],
    [-10,  0,  5,  0,  0,  0,  0,-10],
    [-20,-10,-10, -5, -5,-10,-10,-20]
  ],
  k: [
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-20,-30,-30,-40,-40,-30,-30,-20],
    [-10,-20,-20,-20,-20,-20,-20,-10],
    [20, 20,  0,  0,  0,  0, 20, 20],
    [20, 30, 10,  0,  0, 10, 30, 20]
  ]
};

const STRATEGY_GUIDE = [
  {
    category: "Classic Openings",
    items: [
      { 
        title: "The Ruy Lopez", 
        desc: "One of the most famous openings. White develops the bishop to b5 to pressure Black's knight and control the center." 
      },
      { 
        title: "The Sicilian Defense", 
        desc: "An aggressive response (c5) to White's e4. It fights for the center from the flank and leads to exciting, tactical games." 
      },
      { 
        title: "The Queen's Gambit", 
        desc: "White sacrifices a pawn on c4 to gain strong control of the center. A favorite of many World Champions." 
      }
    ]
  },
  {
    category: "Key Tactics",
    items: [
      { 
        title: "The Fork", 
        desc: "When one piece attacks two enemy pieces at the same time. Knights are famous for their tricky forks!" 
      },
      { 
        title: "The Pin", 
        desc: "A piece cannot move because it would expose a more valuable piece (like the King or Queen) behind it." 
      },
      { 
        title: "Discovered Attack", 
        desc: "Moving a piece to unleash an attack from a piece standing behind it. These are often deadly surprises." 
      }
    ]
  },
  {
    category: "Grandmaster Mindset",
    items: [
      { 
        title: "Prophylaxis", 
        desc: "The art of stopping your opponent's plan before it starts. Don't just look at your moves; ask 'What do they want to do?'" 
      },
      { 
        title: "Control the Center", 
        desc: "The center (e4, d4, e5, d5) is the high ground of chess. Controlling it allows your pieces to move quickly to either side." 
      },
      { 
        title: "Piece Activity", 
        desc: "Grandmasters hate 'bad' pieces. Always try to improve your worst-placed piece rather than moving your best one again." 
      }
    ]
  }
];

const INITIAL_BOARD = [
  ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'],
  ['bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
  ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR'],
];

// Helper to get square evaluation based on color
const getSquareValue = (piece, r, c) => {
  if (!piece) return 0;
  const pData = PIECE_LOGIC[piece];
  if (!pData || !PSQT[pData.type]) return 0;
  const table = PSQT[pData.type];
  const val = pData.color === 'w' ? table[r][c] : table[7 - r][c];
  return (pData.value * 10) + val;
};

/**
 * ENGINE LOGIC (MINIMAX + ALPHA-BETA)
 */
const evaluateBoard = (board) => {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]) {
        const val = getSquareValue(board[r][c], r, c);
        score += board[r][c].startsWith('w') ? val : -val;
      }
    }
  }
  return score;
};

const getLegalMoves = (board, color) => {
  const moves = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.startsWith(color)) {
        const pData = PIECE_LOGIC[piece];
        if (pData) {
          const possibleMoves = generateRawMoves(board, r, c, pData.type, color);
          possibleMoves.forEach(m => moves.push({ from: { r, c }, to: m }));
        }
      }
    }
  }
  return moves;
};

const generateRawMoves = (board, r, c, type, color) => {
  const targets = [];
  const enemyColor = color === 'w' ? 'b' : 'w';

  const addIfValid = (nr, nc) => {
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      if (!board[nr][nc] || board[nr][nc].startsWith(enemyColor)) {
        targets.push({ r: nr, c: nc });
        return !board[nr][nc]; // continue sliding if empty
      }
    }
    return false;
  };

  if (type === 'p') {
    const dir = color === 'w' ? -1 : 1;
    // Advance
    if (r + dir >= 0 && r + dir < 8 && board[r + dir] && !board[r + dir][c]) {
      targets.push({ r: r + dir, c: c });
      if ((color === 'w' && r === 6) || (color === 'b' && r === 1)) {
        if (!board[r + 2 * dir][c]) targets.push({ r: r + 2 * dir, c: c });
      }
    }
    // Captures
    [-1, 1].forEach(dc => {
      const nr = r + dir, nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          if (board[nr] && board[nr][nc] && board[nr][nc].startsWith(enemyColor)) {
            targets.push({ r: nr, c: nc });
          }
      }
    });
  } else if (type === 'n') {
    [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]].forEach(([dr, dc]) => addIfValid(r + dr, c + dc));
  } else if (type === 'b' || type === 'q') {
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([dr, dc]) => {
      let nr = r + dr, nc = c + dc;
      while (addIfValid(nr, nc)) { nr += dr; nc += dc; }
    });
  }
  if (type === 'r' || type === 'q') {
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dr, dc]) => {
      let nr = r + dr, nc = c + dc;
      while (addIfValid(nr, nc)) { nr += dr; nc += dc; }
    });
  } else if (type === 'k') {
    [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]].forEach(([dr, dc]) => addIfValid(r + dr, c + dc));
  }

  return targets;
};

const makeMove = (board, move) => {
  const newBoard = board.map(row => [...row]);
  const piece = newBoard[move.from.r][move.from.c];
  newBoard[move.to.r][move.to.c] = piece;
  newBoard[move.from.r][move.from.c] = null;
  
  // Basic promotion to Queen
  if (piece === 'wP' && move.to.r === 0) newBoard[move.to.r][move.to.c] = 'wQ';
  if (piece === 'bP' && move.to.r === 7) newBoard[move.to.r][move.to.c] = 'bQ';
  
  return newBoard;
};

const minimax = (board, depth, alpha, beta, isMaximizing) => {
  if (depth === 0) return evaluateBoard(board);

  const color = isMaximizing ? 'w' : 'b';
  const moves = getLegalMoves(board, color);

  if (moves.length === 0) return isMaximizing ? -10000 : 10000; // Checkmate/Stalemate simplified

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      const nextBoard = makeMove(board, move);
      const evalScore = minimax(nextBoard, depth - 1, alpha, beta, false);
      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      const nextBoard = makeMove(board, move);
      const evalScore = minimax(nextBoard, depth - 1, alpha, beta, true);
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break;
    }
    return minEval;
  }
};

const findBestMove = (board, depth, color) => {
  try {
      const moves = getLegalMoves(board, color);
      if (moves.length === 0) return null;

      let bestMove = null;
      let bestValue = color === 'w' ? -Infinity : Infinity;

      const shuffled = moves.sort(() => Math.random() - 0.5);

      for (const move of shuffled) {
        const nextBoard = makeMove(board, move);
        const boardValue = minimax(nextBoard, depth - 1, -Infinity, Infinity, color === 'b');
        
        if (color === 'w' && boardValue > bestValue) {
          bestValue = boardValue;
          bestMove = move;
        } else if (color === 'b' && boardValue < bestValue) {
          bestValue = boardValue;
          bestMove = move;
        }
      }
      return bestMove;
  } catch (e) {
      console.error("AI Error:", e);
      return null;
  }
};

/**
 * MAIN COMPONENT
 */
export default function App() {
  const [board, setBoard] = useState(INITIAL_BOARD);
  const [turn, setTurn] = useState('w');
  const [selected, setSelected] = useState(null);
  const [aiDepth, setAiDepth] = useState(2);
  const [playerColor, setPlayerColor] = useState('w');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [gameOver, setGameOver] = useState(null);
  const [history, setHistory] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  
  // Theme State
  const [theme, setTheme] = useState('christmas');
  const styles = THEME_STYLES[theme];
  const assets = THEME_PACKS[theme];

  // Coach State
  const [coachMode, setCoachMode] = useState(false);
  const [coachMessage, setCoachMessage] = useState(theme === 'christmas' ? "Ho Ho Ho! Enable 'Coach Mode' and I'll help you win!" : "Enable Coach Mode for Grandmaster tips!");
  const [hintMove, setHintMove] = useState(null);

  // Update coach message on theme change
  useEffect(() => {
    setCoachMessage(prev => {
        if (!coachMode) return prev;
        return theme === 'christmas' ? "I'm ready to help you save Christmas!" : "I am ready to analyze your game.";
    });
  }, [theme, coachMode]);

  // Coach Feedback Logic
  const generateCoachFeedback = useCallback((move, captured, movePiece) => {
    const messages = [];
    const pieceType = PIECE_LOGIC[movePiece]?.type;
    const capturedName = assets[captured]?.name || 'piece';

    if (captured) {
       messages.push(theme === 'christmas' ? `Merry Christmas! You unwrapped a ${capturedName}!` : `Excellent! You captured a ${capturedName}.`);
       messages.push(theme === 'christmas' ? `Boom! Taking that ${capturedName} earns you a cookie.` : `Material advantage increased.`);
       messages.push(`Nice capture!`);
    } else if (pieceType === 'k') {
       messages.push(theme === 'christmas' ? "Moving Santa? Keep him safe!" : "King safety is paramount. Be careful.");
    } else if (pieceType === 'p' && (move.to.r === 3 || move.to.r === 4)) {
       messages.push("Excellent! Controlling the center is crucial.");
       messages.push("Fighting for the central squares!");
    } else {
       messages.push("Solid developing move.");
       messages.push("Steady progress.");
    }
    return messages[Math.floor(Math.random() * messages.length)];
  }, [assets, theme]);

  const handleMove = useCallback((from, to) => {
    const piece = board[from.r][from.c];
    if (!piece) return;

    const newBoard = makeMove(board, { from, to });
    const captured = board[to.r][to.c];
    
    if (coachMode && turn === playerColor) {
      setCoachMessage(generateCoachFeedback({from, to}, captured, piece));
    }

    setHistory(prev => [...prev, { from, to, piece, captured }]);
    setBoard(newBoard);
    setTurn(prev => prev === 'w' ? 'b' : 'w');
    setSelected(null);
    setHintMove(null);

    if (captured && PIECE_LOGIC[captured]?.type === 'k') {
      const wWin = theme === 'christmas' ? 'Santa Wins!' : 'White Wins!';
      const bWin = theme === 'christmas' ? 'Frost King Wins!' : 'Black Wins!';
      setGameOver(turn === 'w' ? wWin : bWin);
    }
  }, [board, coachMode, turn, playerColor, generateCoachFeedback, theme]);

  // Auto-trigger AI
  useEffect(() => {
    if (!gameOver && turn !== playerColor) {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const move = findBestMove(board, aiDepth, turn);
        if (move) {
          handleMove(move.from, move.to);
        } else {
          const wWin = theme === 'christmas' ? 'Santa Wins!' : 'White Wins!';
          const bWin = theme === 'christmas' ? 'Frost King Wins!' : 'Black Wins!';
          setGameOver(turn === 'w' ? bWin : wWin);
        }
        setIsAiThinking(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [turn, playerColor, board, aiDepth, gameOver, handleMove, theme]);

  const askCoach = () => {
    if (!coachMode) return;
    if (turn !== playerColor) {
      setCoachMessage(theme === 'christmas' ? "Hold your reindeer! It's not your turn." : "Please wait for your turn.");
      return;
    }
    
    setCoachMessage(theme === 'christmas' ? "Checking the Naughty & Nice list..." : "Analyzing position...");
    
    setTimeout(() => {
      const bestMove = findBestMove(board, 2, playerColor);
      if (bestMove) {
        setHintMove(bestMove);
        const piece = board[bestMove.from.r][bestMove.from.c];
        const target = board[bestMove.to.r][bestMove.to.c];
        const pieceName = assets[piece]?.name || 'Piece';
        
        let msg = `Try moving your ${pieceName} to ${String.fromCharCode(97 + bestMove.to.c)}${8 - bestMove.to.r}.`;
        if (target) {
          msg += theme === 'christmas' ? " It's a gift!" : " It wins material.";
        }
        setCoachMessage(msg);
        setTimeout(() => setHintMove(null), 4000);
      } else {
        setCoachMessage("It looks like a tricky position...");
      }
    }, 500);
  };

  const onSquareClick = (r, c) => {
    if (gameOver || isAiThinking || turn !== playerColor) return;

    if (selected) {
      if (selected.r === r && selected.c === c) {
        setSelected(null);
        return;
      }
      const piece = board[r][c];
      if (piece && piece.startsWith(playerColor)) {
        setSelected({ r, c });
        return;
      }
      const pieceAtSelected = board[selected.r][selected.c];
      if (pieceAtSelected) {
        const legalMoves = generateRawMoves(board, selected.r, selected.c, PIECE_LOGIC[pieceAtSelected].type, playerColor);
        if (legalMoves.some(m => m.r === r && m.c === c)) {
          handleMove(selected, { r, c });
        } else {
          setSelected(null);
        }
      }
    } else {
      const piece = board[r][c];
      if (piece && piece.startsWith(playerColor)) {
        setSelected({ r, c });
      }
    }
  };

  const resetGame = () => {
    setBoard(INITIAL_BOARD);
    setTurn('w');
    setSelected(null);
    setGameOver(null);
    setHistory([]);
    setIsAiThinking(false);
    setHintMove(null);
    setCoachMessage(theme === 'christmas' ? "Ready for a new festive game! Ho Ho Ho!" : "New game started. Good luck.");
  };

  const undoMove = () => {
    if (history.length < 2) return; 
    const newHistory = [...history];
    newHistory.pop(); // AI
    newHistory.pop(); // Player
    if (newHistory.length === 0) {
        resetGame();
    } else {
        resetGame(); // Simplified undo
    }
  };

  const validMoves = useMemo(() => {
    if (!selected) return [];
    const piece = board[selected.r][selected.c];
    if (!piece || !PIECE_LOGIC[piece]) return [];
    return generateRawMoves(board, selected.r, selected.c, PIECE_LOGIC[piece].type, PIECE_LOGIC[piece].color);
  }, [selected, board]);

  return (
    <div className={`min-h-screen ${styles.appBg} ${styles.textMain} flex flex-col items-center p-4 md:p-8 font-sans transition-colors duration-500`}>
      {/* Header */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-6">
        <h1 className={`text-3xl font-extrabold tracking-tight flex items-center gap-3 ${styles.textAccent}`}>
          {theme === 'christmas' ? (
            <div className="bg-green-700 p-2 rounded-lg border-2 border-yellow-500"><Snowflake size={24} /></div>
          ) : (
             <div className="bg-indigo-600 p-2 rounded-lg"><Trophy size={24} className="text-white" /></div>
          )}
          {theme === 'christmas' ? 'Christmas Chess' : 'Grandmaster AI'}
        </h1>
        <div className="flex gap-2">
           <button 
            onClick={() => setCoachMode(!coachMode)}
            className={`p-2 rounded-lg transition-colors flex items-center gap-2 border ${coachMode ? styles.buttonPrimary : styles.buttonSecondary}`}
            title="Toggle Coach Mode"
          >
            <GraduationCap size={20} />
            <span className="hidden sm:inline text-sm font-semibold">Coach</span>
          </button>
           <button 
            onClick={() => setShowGuide(!showGuide)}
            className={`p-2 rounded-lg transition-colors flex items-center gap-2 border ${styles.buttonSecondary}`}
            title="Strategy Guide"
          >
            <BookOpen size={20} />
            <span className="hidden sm:inline text-sm font-semibold">Guide</span>
          </button>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-lg transition-colors border ${styles.buttonSecondary}`}
          >
            <Settings size={20} />
          </button>
          <button 
            onClick={resetGame}
            className={`p-2 rounded-lg transition-colors border ${styles.buttonSecondary}`}
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      {/* COACH PANEL */}
      {coachMode && (
        <div className="w-full max-w-4xl mb-6">
          <div className={`bg-gradient-to-r ${theme === 'christmas' ? 'from-green-900/80 to-red-900/80' : 'from-indigo-900/80 to-slate-900/80'} border-2 ${theme === 'christmas' ? 'border-yellow-500/50' : 'border-indigo-500/50'} p-4 rounded-xl flex items-start gap-4 shadow-lg relative overflow-hidden`}>
             <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 opacity-20 bg-white rounded-full blur-xl pointer-events-none" />
             
             <div className={`flex-shrink-0 ${styles.coachIconBg} p-3 rounded-full shadow-lg border-2 border-white/20`}>
               <GraduationCap size={32} className="text-white" />
             </div>
             
             <div className="flex-1 min-w-0">
               <h3 className={`font-bold ${styles.coachText} text-sm uppercase tracking-wider mb-1`}>
                 {theme === 'christmas' ? 'Coach Santa' : 'Grandmaster Garry'}
               </h3>
               <p className={`text-white text-sm md:text-base leading-relaxed font-medium`}>{coachMessage}</p>
             </div>

             <button 
                onClick={askCoach}
                disabled={turn !== playerColor || gameOver}
                className={`flex-shrink-0 flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 rounded-lg font-bold text-sm transition-all border border-white/20`}
             >
                <Lightbulb size={18} />
                Hint
             </button>
          </div>
        </div>
      )}

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
        {/* Sidebar Left: Stats & Status */}
        <div className="lg:col-span-3 order-2 lg:order-1 flex flex-col gap-4">
          <div className={`${styles.panelBg} p-4 rounded-xl shadow-xl border ${styles.panelBorder}`}>
            <h2 className={`text-sm font-semibold uppercase ${styles.textMain} opacity-70 mb-3 tracking-wider`}>Game Status</h2>
            <div className="space-y-4">
              <div className={`flex items-center justify-between p-3 rounded-lg ${turn === 'b' ? 'bg-white/10 border border-white/20' : 'bg-black/20'}`}>
                <div className="flex items-center gap-2">
                  <Cpu size={18} className={turn === 'b' ? styles.textAccent : 'text-slate-500'} />
                  <span className="font-medium">{theme === 'christmas' ? 'Frost King' : 'AI (Black)'}</span>
                </div>
                {turn === 'b' && !gameOver && (
                  <div className="flex gap-1">
                    <div className={`w-1.5 h-1.5 ${styles.aiIndicatorActive} rounded-full animate-bounce`} style={{ animationDelay: '0ms' }} />
                    <div className={`w-1.5 h-1.5 ${styles.aiIndicatorActive} rounded-full animate-bounce`} style={{ animationDelay: '150ms' }} />
                    <div className={`w-1.5 h-1.5 ${styles.aiIndicatorActive} rounded-full animate-bounce`} style={{ animationDelay: '300ms' }} />
                  </div>
                )}
              </div>
              <div className={`flex items-center justify-between p-3 rounded-lg ${turn === 'w' ? 'bg-white/10 border border-white/20' : 'bg-black/20'}`}>
                <div className="flex items-center gap-2">
                  <User size={18} className={turn === 'w' ? styles.textAccent : 'text-slate-500'} />
                  <span className="font-medium">{theme === 'christmas' ? 'Santa' : 'You (White)'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className={`${styles.panelBg} p-4 rounded-xl shadow-xl border ${styles.panelBorder} hidden lg:block`}>
            <h2 className={`text-sm font-semibold uppercase ${styles.textMain} opacity-70 mb-3 tracking-wider`}>History</h2>
            <div className="max-h-64 overflow-y-auto pr-2 custom-scrollbar text-sm space-y-1">
              {history.length === 0 && <p className="opacity-50 italic">No moves yet...</p>}
              {history.map((m, i) => (
                <div key={i} className="flex justify-between py-1 border-b border-white/10 last:border-0">
                  <span className="opacity-50 w-8">{Math.floor(i/2) + 1}.</span>
                  <span className="flex-1 font-mono">
                    {assets[m.piece]?.icon} {String.fromCharCode(97 + m.from.c)}{8 - m.from.r} → {String.fromCharCode(97 + m.to.c)}{8 - m.to.r}
                  </span>
                  {m.captured && assets[m.captured] && <span className={styles.textAccent}>×{assets[m.captured].icon}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center: Board */}
        <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center">
          <div className={`relative group p-3 ${styles.panelBg} rounded-lg shadow-2xl border-4 ${styles.boardBorder}`}>
             {/* Coordinate Labels */}
             <div className={`absolute -left-6 top-0 bottom-0 flex flex-col justify-around py-4 text-xs font-bold ${styles.coordText}`}>
               {[8,7,6,5,4,3,2,1].map(n => <span key={n}>{n}</span>)}
             </div>
             <div className={`absolute left-0 right-0 -bottom-6 flex justify-around px-4 text-xs font-bold ${styles.coordText}`}>
               {['a','b','c','d','e','f','g','h'].map(l => <span key={l}>{l}</span>)}
             </div>

            <div 
              className={`grid grid-cols-8 border-4 ${styles.panelBorder} rounded overflow-hidden shadow-inner`}
              style={{ width: 'min(90vw, 500px)', height: 'min(90vw, 500px)' }}
            >
              {board.map((row, r) => row.map((piece, c) => {
                const isDark = (r + c) % 2 === 1;
                const isSelected = selected && selected.r === r && selected.c === c;
                const isValidMove = validMoves.some(m => m.r === r && m.c === c);
                const isHint = hintMove && ((hintMove.from.r === r && hintMove.from.c === c) || (hintMove.to.r === r && hintMove.to.c === c));
                const lastMove = history.length > 0 && (
                  (history[history.length-1].from.r === r && history[history.length-1].from.c === c) ||
                  (history[history.length-1].to.r === r && history[history.length-1].to.c === c)
                );

                return (
                  <div
                    key={`${r}-${c}`}
                    onClick={() => onSquareClick(r, c)}
                    className={`
                      relative flex items-center justify-center cursor-pointer transition-all duration-200
                      ${isDark ? styles.squareDark : styles.squareLight}
                      ${isSelected ? `ring-inset ring-4 ${styles.highlight} z-10` : ''}
                      ${isHint ? 'ring-inset ring-4 ring-yellow-200 z-10 animate-pulse' : ''}
                      ${lastMove ? 'bg-yellow-400/40' : ''}
                    `}
                  >
                    {/* Move indicator */}
                    {isValidMove && (
                      <div className={`absolute w-4 h-4 rounded-full ${board[r][c] ? 'ring-4 ring-red-500/60' : styles.validMove}`} />
                    )}

                    {/* Piece icon */}
                    {piece && assets[piece] && (
                      <span className={`
                        text-4xl md:text-5xl select-none transform transition-transform duration-200
                        ${isSelected ? 'scale-110 -translate-y-1 drop-shadow-lg' : 'hover:scale-105'}
                        ${piece.startsWith('w') ? styles.pieceWhite : styles.pieceBlack}
                      `}>
                        {assets[piece].icon}
                      </span>
                    )}
                  </div>
                );
              }))}
            </div>

            {/* Game Over Overlay */}
            {gameOver && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-50">
                <Trophy size={64} className="text-yellow-400 mb-4 animate-bounce" />
                <h3 className="text-3xl font-bold text-white mb-2">{gameOver}</h3>
                <button 
                  onClick={resetGame}
                  className={`px-6 py-2 ${styles.buttonPrimary} rounded-full font-bold transition-all transform hover:scale-105 shadow-lg`}
                >
                  Play Again
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 flex gap-4">
            <button onClick={undoMove} className={`flex items-center gap-2 px-4 py-2 ${styles.buttonSecondary} border rounded-lg disabled:opacity-50`} disabled={history.length < 2}>
              <ChevronLeft size={20} /> Undo
            </button>
            <button onClick={resetGame} className={`flex items-center gap-2 px-4 py-2 ${styles.buttonSecondary} border rounded-lg`}>
              <RefreshCw size={20} /> Reset
            </button>
          </div>
        </div>

        {/* Sidebar Right: Settings */}
        <div className={`lg:col-span-3 order-3 fixed lg:relative inset-0 lg:inset-auto bg-black/90 lg:bg-transparent z-40 p-6 lg:p-0 transition-transform ${showSettings ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
           <div className={`${styles.panelBg} p-6 rounded-xl shadow-xl border ${styles.panelBorder} h-fit`}>
              <div className="flex justify-between items-center mb-6">
                <h2 className={`text-lg font-bold ${styles.textMain}`}>Settings</h2>
                <button className={`lg:hidden ${styles.textMain}`} onClick={() => setShowSettings(false)}>×</button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className={`text-xs font-bold ${styles.textMain} opacity-60 uppercase tracking-widest mb-2 block`}>Theme</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                        onClick={() => setTheme('christmas')}
                        className={`py-2 rounded-lg text-sm font-bold transition-all border ${theme === 'christmas' ? 'bg-red-600 text-white border-red-500' : 'bg-transparent text-slate-400 border-slate-600'}`}
                      >
                        Christmas
                    </button>
                    <button
                        onClick={() => setTheme('classic')}
                        className={`py-2 rounded-lg text-sm font-bold transition-all border ${theme === 'classic' ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-transparent text-slate-400 border-slate-600'}`}
                      >
                        Classic
                    </button>
                  </div>
                </div>

                <div>
                  <label className={`text-xs font-bold ${styles.textMain} opacity-60 uppercase tracking-widest mb-2 block`}>Difficulty</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map(d => (
                      <button
                        key={d}
                        onClick={() => setAiDepth(d)}
                        className={`py-2 rounded-lg text-sm font-bold transition-all border ${aiDepth === d ? styles.buttonPrimary : 'bg-transparent opacity-50 border-white/20'}`}
                      >
                        {d === 1 ? 'Easy' : d === 2 ? 'Med' : 'Hard'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`pt-4 border-t ${styles.panelBorder}`}>
                  <h3 className={`text-sm font-semibold mb-3 ${styles.textMain}`}>Logic</h3>
                  <ul className={`text-xs ${styles.textMain} opacity-60 space-y-2`}>
                    <li className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${styles.aiIndicatorActive}`} />
                      Minimax Engine
                    </li>
                    <li className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${styles.aiIndicatorActive}`} />
                      Alpha-Beta Pruning
                    </li>
                  </ul>
                </div>
              </div>
           </div>
        </div>

        {/* Strategy Guide Overlay */}
        {showGuide && (
          <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
            <div className={`${styles.panelBg} w-full max-w-2xl max-h-[80vh] rounded-2xl shadow-2xl border ${styles.panelBorder} flex flex-col`}>
              <div className={`flex justify-between items-center p-6 border-b ${styles.panelBorder}`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2 ${styles.coachIconBg} rounded-lg`}>
                    <BookOpen size={24} className="text-white" />
                  </div>
                  <h2 className={`text-xl font-bold ${styles.textMain}`}>Strategy Guide</h2>
                </div>
                <button 
                  onClick={() => setShowGuide(false)}
                  className={`p-2 hover:bg-white/10 rounded-lg transition-colors ${styles.textMain}`}
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto custom-scrollbar">
                <div className="space-y-8">
                  {STRATEGY_GUIDE.map((section, idx) => (
                    <div key={idx}>
                      <h3 className={`text-lg font-bold ${styles.textAccent} mb-4 uppercase tracking-wider`}>{section.category}</h3>
                      <div className="grid gap-4">
                        {section.items.map((item, itemIdx) => (
                          <div key={itemIdx} className="bg-black/20 p-4 rounded-xl border border-white/10 hover:border-white/30 transition-colors">
                            <h4 className={`font-bold ${styles.textMain} mb-1`}>{item.title}</h4>
                            <p className={`text-sm ${styles.textMain} opacity-70 leading-relaxed`}>{item.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Global CSS for scrollbar */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #777;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
