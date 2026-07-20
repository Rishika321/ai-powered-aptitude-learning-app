const Topic = require("../models/Topic");
const Subtopic = require("../models/Subtopic");
const Question = require("../models/Question");

// ---------------- Topics ----------------

exports.createTopic = async (req, res) => {
    try {
        const { name, description } = req.body;
        if (!name) {
            return res.status(400).json({ success: false, message: "name is required" });
        }

        const existing = await Topic.findOne({ name });
        if (existing) {
            return res.status(400).json({ success: false, message: "Topic already exists" });
        }

        const topic = await Topic.create({ name, description });
        res.status(201).json({ success: true, data: topic });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.listTopics = async (req, res) => {
    try {
        const topics = await Topic.find().sort({ name: 1 });
        res.status(200).json({ success: true, count: topics.length, data: topics });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateTopic = async (req, res) => {
    try {
        const { name, description } = req.body;
        const topic = await Topic.findById(req.params.topicId);
        if (!topic) {
            return res.status(404).json({ success: false, message: "Topic not found" });
        }

        if (name !== undefined) topic.name = name;
        if (description !== undefined) topic.description = description;
        await topic.save();

        res.status(200).json({ success: true, data: topic });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteTopic = async (req, res) => {
    try {
        const { topicId } = req.params;

        const subtopicCount = await Subtopic.countDocuments({ topic: topicId });
        if (subtopicCount > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete a topic that still has subtopics. Delete its subtopics first.",
            });
        }

        const topic = await Topic.findByIdAndDelete(topicId);
        if (!topic) {
            return res.status(404).json({ success: false, message: "Topic not found" });
        }

        res.status(200).json({ success: true, message: "Topic deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ---------------- Subtopics ----------------

exports.createSubtopic = async (req, res) => {
    try {
        const { name, description } = req.body;
        const { topicId } = req.params;

        if (!name) {
            return res.status(400).json({ success: false, message: "name is required" });
        }

        const topic = await Topic.findById(topicId);
        if (!topic) {
            return res.status(404).json({ success: false, message: "Parent topic not found" });
        }

        const subtopic = await Subtopic.create({ topic: topicId, name, description });
        res.status(201).json({ success: true, data: subtopic });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.listSubtopics = async (req, res) => {
    try {
        const subtopics = await Subtopic.find({ topic: req.params.topicId }).sort({ name: 1 });
        res.status(200).json({ success: true, count: subtopics.length, data: subtopics });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateSubtopic = async (req, res) => {
    try {
        const { name, description } = req.body;
        const subtopic = await Subtopic.findById(req.params.subtopicId);
        if (!subtopic) {
            return res.status(404).json({ success: false, message: "Subtopic not found" });
        }

        if (name !== undefined) subtopic.name = name;
        if (description !== undefined) subtopic.description = description;
        await subtopic.save();

        res.status(200).json({ success: true, data: subtopic });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteSubtopic = async (req, res) => {
    try {
        const { subtopicId } = req.params;

        const questionCount = await Question.countDocuments({ subtopic: subtopicId });
        if (questionCount > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete a subtopic that still has questions linked to it.",
            });
        }

        const subtopic = await Subtopic.findByIdAndDelete(subtopicId);
        if (!subtopic) {
            return res.status(404).json({ success: false, message: "Subtopic not found" });
        }

        res.status(200).json({ success: true, message: "Subtopic deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
