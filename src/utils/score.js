export function summarizeBalls(balls) {
  const innings = new Map();
  for (const ball of balls) {
    const inningsNumber = Number(ball.innings) || 1;
    const current = innings.get(inningsNumber) || { runs: 0, latestBall: null };
    current.runs += Number(ball.runs) || 0;
    if (!current.latestBall || Number(ball.seq) > Number(current.latestBall.seq)) {
      current.latestBall = ball;
    }
    innings.set(inningsNumber, current);
  }
  return [...innings.entries()]
    .sort(([left], [right]) => left - right)
    .map(([number, score]) => ({ number, ...score }));
}

export function formatOvers(ball) {
  if (!ball || !Number.isFinite(Number(ball.overNumber)) ||
      !Number.isFinite(Number(ball.ballNumber))) {
    return "—";
  }
  return `${ball.overNumber}.${ball.ballNumber}`;
}

export function sortBallsBySequence(balls) {
  return [...balls].sort((a, b) => Number(a.seq) - Number(b.seq));
}
