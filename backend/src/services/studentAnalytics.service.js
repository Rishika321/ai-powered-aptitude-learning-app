const mongoose = require("mongoose");
const Attempt = require("../models/Attempt");
const Topic = require("../models/Topic");
const Mastery = require("../models/Mastery");
const User = require("../models/User");

// -------------------- STUDENT ANALYTICS --------------------

// Overall accuracy for a student
exports.getOverallAccuracy = async (userId) => {
    const result = await Attempt.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        {
            $group: {
                _id: null,
                totalAttempts: { $sum: 1 },
                correctAttempts: { $sum: { $cond: ["$correct", 1, 0] } },
                totalMarks: { $sum: "$marks" },
            },
        },
    ]);

    if (!result.length) return { totalAttempts: 0, correctAttempts: 0, totalMarks: 0, accuracy: 0 };

    const { totalAttempts, correctAttempts, totalMarks } = result[0];

    return {
        totalAttempts,
        correctAttempts,
        totalMarks,
        accuracy: Math.round((correctAttempts / totalAttempts) * 100),
    };
};

// Performance per topic (Attempt only stores questionId, so we join through Question)
exports.getTopicPerformance = async (userId) => {
    const data = await Attempt.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        {
            $lookup: {
                from: "questions",
                localField: "questionId",
                foreignField: "_id",
                as: "question",
            },
        },
        { $unwind: "$question" },
        {
            $group: {
                _id: "$question.topic",
                attempts: { $sum: 1 },
                correct: { $sum: { $cond: ["$correct", 1, 0] } },
            },
        },
    ]);

    const topics = await Topic.find({ _id: { $in: data.map((d) => d._id) } });

    return data.map((d) => {
        const topic = topics.find((t) => t._id.toString() === d._id?.toString());
        return {
            topic: topic?.name || "Unknown",
            attempts: d.attempts,
            accuracy: Math.round((d.correct / d.attempts) * 100),
        };
    });
};

// Weak subtopics for a student (computed from masteryScore, not a stored "level")
exports.getWeakSubtopics = async (userId, threshold = 0.4) => {
    const weak = await Mastery.find({ userId, masteryScore: { $lt: threshold } })
        .populate("topicId", "name")
        .populate("subtopicId", "name");

    return weak.map((w) => ({
        topic: w.topicId?.name || "Unknown",
        subtopic: w.subtopicId?.name || "Unknown",
        masteryScore: w.masteryScore,
        nextReviewAt: w.nextReviewAt,
    }));
};

// Time analytics per student
exports.getTimeAnalytics = async (userId) => {
    const result = await Attempt.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        {
            $group: {
                _id: null,
                avgTime: { $avg: "$timeTaken" },
                minTime: { $min: "$timeTaken" },
                maxTime: { $max: "$timeTaken" },
            },
        },
    ]);

    if (!result.length) return { averageTimePerQuestion: 0, fastest: 0, slowest: 0 };

    return {
        averageTimePerQuestion: Math.round(result[0].avgTime),
        fastest: result[0].minTime,
        slowest: result[0].maxTime,
    };
};

// -------------------- ADMIN ANALYTICS --------------------

exports.getAdminOverview = async () => {
    const totalUsers = await User.countDocuments();
    const totalAttempts = await Attempt.countDocuments();

    const accuracyData = await Attempt.aggregate([
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                correct: { $sum: { $cond: ["$correct", 1, 0] } },
            },
        },
    ]);

    let averageAccuracy = 0;
    if (accuracyData.length > 0) averageAccuracy = (accuracyData[0].correct / accuracyData[0].total) * 100;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const activeUsers = await Attempt.distinct("userId", { createdAt: { $gte: sevenDaysAgo } });

    return {
        totalUsers,
        totalAttempts,
        averageAccuracy: Math.round(averageAccuracy),
        activeUsersLast7Days: activeUsers.length,
    };
};

exports.getStudentsPerformance = async () => {
    const students = await User.find({ role: "student" });
    const result = [];

    for (const student of students) {
        const attempts = await Attempt.find({ userId: student._id });
        const totalAttempts = attempts.length;
        const correctAttempts = attempts.filter((a) => a.correct).length;
        const accuracy = totalAttempts === 0 ? 0 : Math.round((correctAttempts / totalAttempts) * 100);

        result.push({
            name: student.name,
            email: student.email,
            attempts: totalAttempts,
            correctAttempts,
            accuracy,
        });
    }

    return result;
};

// Admin topics analytics
exports.getAdminTopicsAnalytics = async () => {
    const data = await Attempt.aggregate([
        {
            $lookup: {
                from: "questions",
                localField: "questionId",
                foreignField: "_id",
                as: "questionData",
            },
        },
        { $unwind: "$questionData" },
        {
            $group: {
                _id: "$questionData.topic",
                attempts: { $sum: 1 },
                correctAttempts: { $sum: { $cond: ["$correct", 1, 0] } },
            },
        },
        {
            $lookup: {
                from: "topics",
                localField: "_id",
                foreignField: "_id",
                as: "topicInfo",
            },
        },
        { $unwind: { path: "$topicInfo", preserveNullAndEmptyArrays: true } },
        {
            $project: {
                _id: 0,
                topicId: "$_id",
                topic: { $ifNull: ["$topicInfo.name", "Unknown"] },
                attempts: 1,
                accuracy: { $multiply: [{ $divide: ["$correctAttempts", "$attempts"] }, 100] },
            },
        },
    ]);

    return data;
};

// Student progress (topic/subtopic mastery)
exports.getStudentProgress = async (userId) => {
    const masteryData = await Mastery.find({ userId }).populate("topicId subtopicId");
    const topicsMap = {};

    masteryData.forEach((item) => {
        const topicName = item.topicId?.name || "Unknown";
        if (!topicsMap[topicName]) topicsMap[topicName] = [];

        topicsMap[topicName].push({
            subtopic: item.subtopicId?.name || "Unknown",
            masteryScore: item.masteryScore,
            nextReviewAt: item.nextReviewAt,
        });
    });

    return Object.keys(topicsMap).map((topic) => ({ topic, subtopics: topicsMap[topic] }));
};

// Question analytics
exports.getQuestionAnalytics = async () => {
    const analytics = await Attempt.aggregate([
        { $group: { _id: "$questionId", attempts: { $sum: 1 }, correct: { $sum: { $cond: ["$correct", 1, 0] } } } },
        { $lookup: { from: "questions", localField: "_id", foreignField: "_id", as: "question" } },
        { $unwind: "$question" },
        {
            $project: {
                questionText: "$question.questionText",
                attempts: 1,
                correct: 1,
                accuracy: { $multiply: [{ $divide: ["$correct", "$attempts"] }, 100] },
            },
        },
        { $sort: { accuracy: 1 } },
    ]);

    return analytics;
};

// Student insights
exports.getStudentInsights = async (userId) => {
    const insights = await Attempt.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        { $lookup: { from: "questions", localField: "questionId", foreignField: "_id", as: "question" } },
        { $unwind: "$question" },
        {
            $group: {
                _id: null,
                totalAttempts: { $sum: 1 },
                wrongAttempts: { $sum: { $cond: ["$correct", 0, 1] } },
                errorTypes: { $push: "$aiFeedback.errorType" },
                topics: { $push: { topic: "$question.topic", correct: "$correct" } },
            },
        },
    ]);

    if (!insights.length) return {};

    const data = insights[0];

    const errorCount = {};
    data.errorTypes.forEach((err) => { if (err) errorCount[err] = (errorCount[err] || 0) + 1; });
    let commonError = null, max = 0;
    for (let err in errorCount) if (errorCount[err] > max) { max = errorCount[err]; commonError = err; }

    const topicStats = {};
    data.topics.forEach((t) => {
        const key = t.topic ? t.topic.toString() : "unknown";
        if (!topicStats[key]) topicStats[key] = { attempts: 0, correct: 0 };
        topicStats[key].attempts += 1;
        if (t.correct) topicStats[key].correct += 1;
    });

    let weakTopicId = null, lowestAccuracy = 1;
    for (let topic in topicStats) {
        const accuracy = topicStats[topic].correct / topicStats[topic].attempts;
        if (accuracy < lowestAccuracy) { lowestAccuracy = accuracy; weakTopicId = topic; }
    }

    let weakTopicName = "Unknown";
    if (weakTopicId && weakTopicId !== "unknown") {
        const topicDoc = await Topic.findById(weakTopicId);
        weakTopicName = topicDoc?.name || "Unknown";
    }

    return {
        totalAttempts: data.totalAttempts,
        wrongAttempts: data.wrongAttempts,
        commonErrorType: commonError,
        weakTopic: weakTopicName,
        recommendation: "Practice more questions in your weakest topic and review conceptual mistakes.",
    };
};

// Leaderboard
exports.getLeaderboard = async () => {
    const leaderboard = await Attempt.aggregate([
        {
            $group: {
                _id: "$userId",
                attempts: { $sum: 1 },
                correct: { $sum: { $cond: ["$correct", 1, 0] } },
                marks: { $sum: "$marks" },
                lastAttemptAt: { $max: "$createdAt" },
            },
        },
        { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
        { $unwind: "$user" },
        {
            $project: {
                _id: 0,
                userId: "$_id",
                name: "$user.name",
                attempts: 1,
                correct: 1,
                // "score" is the weighted marks total (Easy = 2, Medium = 3, Hard = 5 marks
                // per correct answer) — shown in the UI as the student's total score till now.
                score: "$marks",
                lastAttemptAt: 1,
                accuracy: { $multiply: [{ $divide: ["$correct", "$attempts"] }, 100] },
            },
        },
        { $sort: { accuracy: -1, score: -1 } },
        { $limit: 10 },
    ]);

    return leaderboard;
};
