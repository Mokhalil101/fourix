var FX = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/ai/index.ts
  var index_exports = {};
  __export(index_exports, {
    choose: () => choose,
    dropRow: () => dropRow,
    winningLine: () => winningLine
  });

  // src/engine/game-engine.ts
  var COLS = 7;
  var ROWS = 6;
  var LINES = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]])
    if (r + 3 * dr < ROWS && c + 3 * dc >= 0 && c + 3 * dc < COLS) LINES.push([0, 1, 2, 3].map((i) => (r + dr * i) * COLS + c + dc * i));
  function dropRow(b, col) {
    if (!Number.isInteger(col) || col < 0 || col >= COLS) return -1;
    for (let r = ROWS - 1; r >= 0; r--) if (!b[r * COLS + col]) return r;
    return -1;
  }
  var winningLine = (b, p) => LINES.find((l) => l.every((i) => b[i] === p)) ?? null;

  // src/ai/evaluation.ts
  function evaluate(b, p) {
    let score = 0;
    for (const line of LINES) {
      let mine = 0, theirs = 0;
      for (const i of line) {
        if (b[i] === p) mine++;
        else if (b[i]) theirs++;
      }
      if (mine && !theirs) score += mine === 3 ? 50 : mine === 2 ? 5 : 0;
      if (theirs && !mine) score -= theirs === 3 ? 60 : theirs === 2 ? 5 : 0;
    }
    for (let r = 0; r < 6; r++) {
      const v = b[r * 7 + 3];
      if (v) score += v === p ? 6 : -6;
    }
    return score;
  }

  // src/ai/minimax.ts
  var ORDER = [3, 2, 4, 1, 5, 0, 6];
  var legalMoves = (b) => ORDER.filter((c) => !b[c]);
  function isWinningMove(b, col, p) {
    const i = dropRow(b, col) * 7 + col;
    b[i] = p;
    const won = !!winningLine(b, p);
    b[i] = 0;
    return won;
  }
  var TIMEOUT = "time";
  function createSearch(deadline) {
    const table = /* @__PURE__ */ new Map();
    let nodes = 0;
    return function search(b, depth, alpha, beta, p) {
      if (!(++nodes & 1023) && Date.now() > deadline) throw TIMEOUT;
      const moves = legalMoves(b);
      if (!moves.length) return 0;
      for (const c of moves) if (isWinningMove(b, c, p)) return 1e5 + depth;
      if (!depth) return evaluate(b, p);
      const key = b.join("") + p, hit = table.get(key), start = alpha;
      if (hit) {
        if (hit.depth >= depth) {
          if (hit.flag === 0) return hit.value;
          if (hit.flag > 0) alpha = Math.max(alpha, hit.value);
          else beta = Math.min(beta, hit.value);
          if (alpha >= beta) return hit.value;
        }
        moves.splice(moves.indexOf(hit.move), 1);
        moves.unshift(hit.move);
      }
      let best = -1e9, bestMove = moves[0];
      for (const c of moves) {
        const i = dropRow(b, c) * 7 + c;
        b[i] = p;
        const value = -search(b, depth - 1, -beta, -alpha, 3 - p);
        b[i] = 0;
        if (value > best) {
          best = value;
          bestMove = c;
        }
        alpha = Math.max(alpha, value);
        if (alpha >= beta) break;
      }
      if (table.size > 3e5) table.clear();
      table.set(key, { depth, value: best, move: bestMove, flag: best <= start ? -1 : best >= beta ? 1 : 0 });
      return best;
    };
  }

  // src/ai/difficulty.ts
  var DEPTH = { easy: 2, medium: 3, hard: 7, impossible: 42 };
  function choose(board, p, level) {
    const b = [...board], other = 3 - p, moves = legalMoves(b);
    const random = () => moves[Math.random() * moves.length | 0];
    const win = moves.find((c) => isWinningMove(b, c, p));
    const block = moves.find((c) => isWinningMove(b, c, other));
    if (level === "easy") {
      if (win !== void 0 && Math.random() < 0.7) return win;
      if (block !== void 0 && Math.random() < 0.5) return block;
      if (Math.random() < 0.5) return random();
    } else {
      if (win !== void 0) return win;
      if (block !== void 0) return block;
    }
    const search = createSearch(Date.now() + (level === "impossible" ? 2500 : 8e3));
    let best = moves[0];
    try {
      for (let depth = 1; depth <= DEPTH[level]; depth++) {
        let top = -1e9, pick = best;
        for (const c of [best, ...moves.filter((m) => m !== best)]) {
          const i = dropRow(b, c) * 7 + c;
          b[i] = p;
          const value = winningLine(b, p) ? 1e6 : -search(b, depth - 1, -1e9, -top, other);
          b[i] = 0;
          if (value > top) {
            top = value;
            pick = c;
          }
        }
        best = pick;
        if (Math.abs(top) >= 1e5) break;
      }
    } catch (e) {
      if (e !== TIMEOUT) throw e;
    }
    return best;
  }
  return __toCommonJS(index_exports);
})();
function core(){return{row:FX.dropRow,win:FX.winningLine,choose:FX.choose}}
