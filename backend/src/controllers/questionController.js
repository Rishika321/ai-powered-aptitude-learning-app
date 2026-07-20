const Question = require("../models/Question");

exports.approveQuestion = async (req, res) => {
    try {
        const { id } = req.params;

        const question = await Question.findById(id);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question not found",
            });
        }

        if (question.status === "approved") {
            return res.status(400).json({
                success: false,
                message: "Question already approved",
            });
        }

        // ✅ Set approval status and audit metadata
        question.status = "approved";
        question.approvedAt = new Date();
        question.approvedBy = req.user.id; // <-- THIS LINE IS NEW

        await question.save();

        res.status(200).json({
            success: true,
            message: "Question approved successfully",
            data: question,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to approve question",
            error: error.message,
        });
    }
};
