const express = require('express');
const {
  getShows,
  getShowById,
  createShow,
  updateShow,
  deleteShow
} = require('../controllers/showController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const {
  validateShow,
  validateObjectId
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getShows);
router.get('/:id', validateObjectId('id'), getShowById);
router.post('/', protect, authorizeRoles('admin'), validateShow, createShow);
router.put('/:id', protect, authorizeRoles('admin'), validateObjectId('id'), updateShow);
router.delete('/:id', protect, authorizeRoles('admin'), validateObjectId('id'), deleteShow);

module.exports = router;
