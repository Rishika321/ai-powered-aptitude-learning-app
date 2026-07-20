const model = require("./gemini");

/**
 * Sends a prompt to Gemini and returns plain text output
 * @param {string} prompt
 * @returns {Promise<string>}
 */
async function generateWithAI(prompt) {
    try {
        const result = await model.generateContent(prompt);

        // Gemini returns a structured response — extract text safely
        const response = result.response;
        const text = response.text();

        return text;
    } catch (error) {
        console.error("AI generation error:", error.message);
        throw new Error("Failed to generate AI response");
    }
}

module.exports = {
    generateWithAI,
};
