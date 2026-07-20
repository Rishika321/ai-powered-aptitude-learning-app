const studentAnalyticsService = require("../services/studentAnalytics.service");

exports.getOverallAccuracy = async (req, res) => {
    const data = await studentAnalyticsService.getOverallAccuracy(req.user.id);
    res.json({ success: true, data });
};

exports.getTopicPerformance = async (req, res) => {
    const data = await studentAnalyticsService.getTopicPerformance(req.user.id);
    res.json({ success: true, data });
};

exports.getWeakSubtopics = async (req, res) => {
    const data = await studentAnalyticsService.getWeakSubtopics(req.user.id);
    res.json({ success: true, data });
};

exports.getTimeAnalytics = async (req, res) => {
    const data = await studentAnalyticsService.getTimeAnalytics(req.user.id);
    res.json({ success: true, data });
};

exports.getAdminOverview = async (req, res) => {
    try {
        const analyticsService = require("../services/studentAnalytics.service");

        const data = await analyticsService.getAdminOverview();

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching admin overview",
            error: error.message
        });
    }
};

exports.getStudentsPerformance = async (req, res) => {
    try {
        const data = await studentAnalyticsService.getStudentsPerformance();

        res.json({
            success: true,
            data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching students performance",
            error: error.message
        });
    }
};

exports.getAdminTopicsAnalytics = async (req, res) => {
    try {
        const data = await studentAnalyticsService.getAdminTopicsAnalytics();

        res.json({
            success: true,
            data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching topic analytics",
            error: error.message
        });
    }
};

exports.getStudentProgress = async (req, res) => {
    try {
        const data = await studentAnalyticsService.getStudentProgress(req.user.id);

        res.json({
            success: true,
            data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching student progress",
            error: error.message
        });
    }
};



exports.getQuestionAnalytics = async (req, res) => {

    try {

        const data = await studentAnalyticsService.getQuestionAnalytics();

        res.json({
            success: true,
            data
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Error fetching question analytics",
            error: error.message
        });

    }

};

exports.getStudentInsights = async (req, res) => {
    try {

        const data = await studentAnalyticsService.getStudentInsights(req.user.id);

        res.json({
            success: true,
            data
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Error fetching student insights",
            error: error.message
        });

    }
};

exports.getLeaderboard = async (req, res) => {
    try {

        const data = await studentAnalyticsService.getLeaderboard();

        res.json({
            success: true,
            data
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Error fetching leaderboard",
            error: error.message
        });

    }
};