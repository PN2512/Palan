const express = require('express');
const router = express.Router();
const Feeding = require('../models/Feeding');
const auth = require('../middleware/auth');

// GET /api/feedings - Fetch all feeding schedules for the logged-in user
router.get('/', auth, async (req, res) => {
    try {
        const feedings = await Feeding.find({ userId: req.user.userId }).sort({ createdAt: -1 });
        res.status(200).json(feedings);
    } catch (error) {
        console.error('Error fetching feedings:', error.message);
        res.status(500).json({ message: 'Error fetching feeding schedules' });
    }
});

// POST /api/feedings - Add a new feeding schedule
router.post('/', auth, async (req, res) => {
    try {
        const { petName, time, food, portion } = req.body;
        if (!petName || !time || !food) {
            return res.status(400).json({ message: 'petName, time, and food are required' });
        }
        const newFeeding = new Feeding({
            userId: req.user.userId,
            petName,
            time,
            food,
            portion: portion || 'Standard portion'
        });
        const savedFeeding = await newFeeding.save();
        res.status(201).json(savedFeeding);
    } catch (error) {
        console.error('Error creating feeding:', error.message);
        res.status(500).json({ message: 'Error creating feeding schedule' });
    }
});

// DELETE /api/feedings/:id - Remove/complete a feeding schedule
router.delete('/:id', auth, async (req, res) => {
    try {
        const feeding = await Feeding.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
        if (!feeding) return res.status(404).json({ message: 'Feeding schedule not found' });
        res.status(200).json({ message: 'Feeding schedule removed' });
    } catch (error) {
        console.error('Error deleting feeding:', error.message);
        res.status(500).json({ message: 'Error deleting feeding schedule' });
    }
});

module.exports = router;
