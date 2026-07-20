// Marks awarded for a correctly-answered question, based on its difficulty (1-5).
//   difficulty 1-2 -> Easy   -> 2 marks
//   difficulty 3   -> Medium -> 3 marks
//   difficulty 4-5 -> Hard   -> 5 marks
function getDifficultyLabel(difficulty) {
    if (difficulty <= 2) return "Easy";
    if (difficulty === 3) return "Medium";
    return "Hard";
}

function getMarksForDifficulty(difficulty) {
    if (!difficulty) return 2; // default to Easy marks when difficulty is missing
    if (difficulty <= 2) return 2;
    if (difficulty === 3) return 3;
    return 5;
}

module.exports = { getDifficultyLabel, getMarksForDifficulty };
