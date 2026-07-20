const REVIEW_INTERVALS_DAYS = { 1: 1, 2: 3, 3: 7 };

function addDays(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
}

/**
 * Advances (or resets) a mastery record's spaced-repetition schedule based on
 * whether the latest attempt was correct.
 * - Correct: move to the next stage (1 -> 3 -> 7 day gap), capped at stage 3.
 * - Incorrect: reset to stage 1 (re-ask tomorrow).
 * Mutates and returns the mastery doc (caller is responsible for .save()).
 */
function updateSpacedRepetition(mastery, correct, now = new Date()) {
    mastery.lastAttemptAt = now;

    if (correct) {
        mastery.consecutiveCorrect += 1;
        mastery.reviewStage = Math.min(3, (mastery.reviewStage || 0) + 1);
    } else {
        mastery.consecutiveCorrect = 0;
        mastery.reviewStage = 1;
    }

    const intervalDays = REVIEW_INTERVALS_DAYS[mastery.reviewStage] || 1;
    mastery.nextReviewAt = addDays(now, intervalDays);

    return mastery;
}

/**
 * Updates a user's daily streak. Call once per "practice session" (e.g. on
 * first attempt of the day), not per question, to avoid double-counting.
 */
function updateStreak(user, now = new Date()) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const last = user.streak?.lastActiveDate
        ? new Date(
              user.streak.lastActiveDate.getFullYear(),
              user.streak.lastActiveDate.getMonth(),
              user.streak.lastActiveDate.getDate()
          )
        : null;

    if (!last) {
        user.streak.current = 1;
    } else {
        const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) {
            // already counted today, no-op
        } else if (diffDays === 1) {
            user.streak.current += 1;
        } else {
            user.streak.current = 1; // streak broken
        }
    }

    user.streak.longest = Math.max(user.streak.longest || 0, user.streak.current);
    user.streak.lastActiveDate = now;

    return user;
}

module.exports = { updateSpacedRepetition, updateStreak };
