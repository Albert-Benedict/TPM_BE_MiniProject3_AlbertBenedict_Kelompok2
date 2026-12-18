const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { uploadSingleImage } = require('../middlewares/upload');
const {
  getCategories,
  getItems,
  createItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');

const router = express.Router();

router.get('/categories', getCategories);
router.get('/items', getItems);
router.post('/items', authMiddleware, uploadSingleImage('image'), createItem);
router.put('/items/:id', authMiddleware, uploadSingleImage('image'), updateItem);
router.delete('/items/:id', authMiddleware, deleteItem);

module.exports = router;