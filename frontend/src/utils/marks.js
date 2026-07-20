// Marks awarded for a correctly-answered question, based on its difficulty (1-5).
//   difficulty 1-2 -> Easy   -> 2 marks
//   difficulty 3   -> Medium -> 3 marks
//   difficulty 4-5 -> Hard   -> 5 marks
export function getDifficultyLabel(difficulty) {
  if (!difficulty) return "Easy";
  if (difficulty <= 2) return "Easy";
  if (difficulty === 3) return "Medium";
  return "Hard";
}

export function getMarksForDifficulty(difficulty) {
  if (!difficulty) return 2;
  if (difficulty <= 2) return 2;
  if (difficulty === 3) return 3;
  return 5;
}

// Green / orange / red bucket for a percentage score (0-100), used for
// leaderboard and result-circle coloring.
export function getScoreColorVar(percent) {
  if (percent >= 70) return "var(--growth)";
  if (percent >= 40) return "var(--amber)";
  return "var(--coral)";
}

export function getScoreSoftColorVar(percent) {
  if (percent >= 70) return "var(--growth-soft)";
  if (percent >= 40) return "var(--amber-soft)";
  return "var(--coral-soft)";
}
