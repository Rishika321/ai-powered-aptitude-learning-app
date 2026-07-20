const { generateWithAI } = require("../utils/aiClient");

/**
 * Allowed error types (must match Attempt schema)
 */
const ERROR_TYPES = [
    "CONCEPTUAL",
    "CALCULATION",
    "LOGICAL",
    "MISINTERPRETATION",
    "GUESS",
    "TIME_PRESSURE",
    "UNKNOWN",
];

/**
 * Gemini sometimes wraps JSON in ```json ... ```
 * This function cleans the response safely
 */
function cleanAIResponse(text) {
    if (!text) return "";

    return text
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();
}

/**
 * Generates AI feedback for an incorrect answer
 * @param {Object} params
 */
async function generateAIFeedback({
    questionText,
    options,
    correctAnswer,
    studentAnswer,
    difficulty,
    subtopic,
}) {
    const prompt = `
You are an educational AI tutor.

Analyze the student's incorrect answer.

Question:
${questionText}

Options:
${options && options.length ? options.join(", ") : "N/A"}

Correct Answer:
${correctAnswer}

Student Answer:
${studentAnswer}

Difficulty Level:
${difficulty}

Subtopic:
${subtopic}

Your task:
1. Identify the primary reason the answer is wrong
2. Classify the error type
3. Explain the mistake clearly (minimum 20 characters)
4. Give one short improvement tip

Respond ONLY in valid JSON:

{
  "errorType": "CONCEPTUAL | CALCULATION | LOGICAL | MISINTERPRETATION | GUESS | TIME_PRESSURE | UNKNOWN",
  "explanation": "string",
  "improvementTip": "string",
  "confidenceScore": number between 0 and 1
}
`;

    // Call Gemini via aiClient
    const aiResponse = await generateWithAI(prompt);

    // Clean Gemini formatting
    const cleanedResponse = cleanAIResponse(aiResponse);

    let feedback;
    try {
        feedback = JSON.parse(cleanedResponse);
    } catch (error) {
        console.error("Invalid AI JSON:", aiResponse);
        throw new Error("AI response is not valid JSON");
    }

    // Validate errorType
    if (!ERROR_TYPES.includes(feedback.errorType)) {
        feedback.errorType = "UNKNOWN";
    }

    // Validate explanation
    if (
        !feedback.explanation ||
        typeof feedback.explanation !== "string" ||
        feedback.explanation.length < 20
    ) {
        throw new Error("Invalid or insufficient AI explanation");
    }

    // Validate confidence score
    if (
        typeof feedback.confidenceScore !== "number" ||
        feedback.confidenceScore < 0 ||
        feedback.confidenceScore > 1
    ) {
        feedback.confidenceScore = 0.5;
    }

    return {
        errorType: feedback.errorType,
        explanation: feedback.explanation,
        improvementTip: feedback.improvementTip || "",
        confidenceScore: feedback.confidenceScore,
    };
}

module.exports = {
    generateAIFeedback,
};
