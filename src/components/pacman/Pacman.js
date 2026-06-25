import React, { useEffect, useRef, useState } from "react";
import "./Pacman.css";

const MAZE = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 1, 2, 2, 2, 2, 1],
  [1, 2, 1, 2, 2, 2, 1, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 1, 2, 2, 1],
  [1, 2, 2, 2, 3, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

const DIRS = {
  ArrowUp: { dx: 0, dy: -1, name: "up" },
  ArrowDown: { dx: 0, dy: 1, name: "down" },
  ArrowLeft: { dx: -1, dy: 0, name: "left" },
  ArrowRight: { dx: 1, dy: 0, name: "right" },
};

const ROWS = MAZE.length;
const COLS = MAZE[0].length;
const CELL_W = 300 / COLS;
const CELL_H = 186 / ROWS;

function cloneMaze(maze) {
  return maze.map((row) => row.slice());
}

export default function Pacman() {
  const [maze, setMaze] = useState(cloneMaze(MAZE));
  const [pacman, setPacman] = useState({ x: 1, y: 1, dir: "right" });
  const [ghost, setGhost] = useState({
    x: 8,
    y: 4,
    dir: "left",
    mode: "normal",
  });
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState("playing"); // playing, win, lose
  const [powered, setPowered] = useState(false);
  const poweredTimer = useRef(null);
  const boardRef = useRef(null);

  useEffect(() => {
    boardRef.current.focus();
  }, []);

  // Pacman movement
  function handleKeyDown(e) {
    if (!DIRS[e.key] || gameState !== "playing") return;
    movePacman(DIRS[e.key]);
  }

  function movePacman(dirObj) {
    let { x, y } = pacman;
    let nx = x + dirObj.dx,
      ny = y + dirObj.dy;
    if (maze[ny][nx] !== 1) {
      let cell = maze[ny][nx];
      let newMaze = cloneMaze(maze);
      let newScore = score;
      let newPowered = powered;
      if (cell === 2) {
        newMaze[ny][nx] = 0;
        newScore += 10;
      }
      if (cell === 3) {
        newMaze[ny][nx] = 0;
        newScore += 50;
        newPowered = true;
        if (poweredTimer.current) clearTimeout(poweredTimer.current);
        poweredTimer.current = setTimeout(() => setPowered(false), 6000);
      }
      setMaze(newMaze);
      setScore(newScore);
      setPacman({ x: nx, y: ny, dir: dirObj.name });
      setPowered(newPowered);

      // Win check
      if (newMaze.flat().filter((c) => c === 2 || c === 3).length === 0) {
        setGameState("win");
      }
    } else {
      setPacman((p) => ({ ...p, dir: dirObj.name }));
    }
  }

  useEffect(() => {
    if (gameState !== "playing") return;
    const interval = setInterval(() => {
      let { x: gx, y: gy } = ghost;
      let { x: px, y: py } = pacman;
      let options = [];
      for (let key in DIRS) {
        let { dx, dy } = DIRS[key];
        let nx = gx + dx,
          ny = gy + dy;
        if (maze[ny][nx] !== 1)
          options.push({ x: nx, y: ny, dir: DIRS[key].name });
      }
      options.sort(
        (a, b) =>
          Math.abs(a.x - px) +
          Math.abs(a.y - py) -
          (Math.abs(b.x - px) + Math.abs(b.y - py))
      );
      let next = options[0] || { x: gx, y: gy, dir: ghost.dir };
      setGhost((g) => ({ ...g, ...next }));

      // Collision
      if (next.x === pacman.x && next.y === pacman.y) {
        if (powered) {
          setGhost({ x: 8, y: 4, dir: "left", mode: "normal" });
          setScore((s) => s + 200);
        } else {
          setGameState("lose");
        }
      }
    }, 350);
    return () => clearInterval(interval);
  }, [ghost, pacman, maze, powered, gameState]);

  useEffect(() => {
    if (ghost.x === pacman.x && ghost.y === pacman.y) {
      if (powered) {
        setGhost({ x: 8, y: 4, dir: "left", mode: "normal" });
        setScore((s) => s + 200);
      } else {
        setGameState("lose");
      }
    }
  }, [ghost, pacman, powered]);

  function resetGame() {
    setMaze(cloneMaze(MAZE));
    setPacman({ x: 1, y: 1, dir: "right" });
    setGhost({ x: 8, y: 4, dir: "left", mode: "normal" });
    setScore(0);
    setGameState("playing");
    setPowered(false);
    if (poweredTimer.current) clearTimeout(poweredTimer.current);
  }

  return (
    <div className="pacman-container">
      <div className="hud">
        <span className="score">Score: {score}</span>
        {gameState !== "playing" && (
          <button
            onClick={resetGame}
            className={`restart-btn${gameState === "lose" ? " gameover" : ""}`}
          >
            {gameState === "win" ? (
              "You Win! Play Again"
            ) : (
              <span className="gameover-text">Game Over! Retry</span>
            )}
          </button>
        )}
      </div>
      <div
        className="board"
        tabIndex={0}
        ref={boardRef}
        onKeyDown={handleKeyDown}
        style={{ width: 300, height: 186 }}
      >
        {maze.map((row, y) =>
          row.map((cell, x) => (
            <div
              className={`cell cell-${cell}`}
              key={`${x}-${y}`}
              style={{
                width: `${CELL_W}px`,
                height: `${CELL_H}px`,
              }}
            >
              {cell === 2 && <div className="dot"></div>}
              {cell === 3 && <div className="power"></div>}

              {pacman.x === x && pacman.y === y && (
                <div
                  className={`pacman pacman-${pacman.dir} ${
                    powered ? "powered" : ""
                  }`}
                ></div>
              )}

              {ghost.x === x && ghost.y === y && (
                <div className={`ghost ${powered ? "frightened" : ""}`}></div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
