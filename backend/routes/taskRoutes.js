
const express = require('express');
const router = express.Router();

const Task = require('../models/Task');
const authMiddleware = require('../middleware/authMiddleware');

// Apply authentication to all task routes
router.use(authMiddleware);

// GET - Fetch logged-in user's tasks
router.get('/', async (req, res) => {
    try {
        const tasks = await Task.find({
            user: req.user.userId
        }).sort({ createdAt: -1 });

        res.status(200).json(tasks);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST - Create a new task
router.post('/', async (req, res) => {
    try {
        const { title, description, priority, status, dueDate } = req.body;

        const newTask = new Task({
            title,
            description,
            priority,
            status,
            dueDate: dueDate || null,
            user: req.user.userId
        });

        const savedTask = await newTask.save();

        res.status(201).json(savedTask);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT - Update user's own task
router.put('/:id', async (req, res) => {
    try {
        if (!Task.base.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid task ID'
            });
        }

        const { user, _id, ...updates } = req.body;

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.userId
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.status(200).json(updatedTask);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE - Delete user's own task
router.delete('/:id', async (req, res) => {
    try {
        if (!Task.base.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid task ID'
            });
        }

        const deletedTask = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!deletedTask) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.status(200).json({
            message: 'Task deleted successfully'
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
