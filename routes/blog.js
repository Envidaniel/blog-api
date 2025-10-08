const express = require('express');
const { verifyToken } = require('../middleware/auth');
const blogController = require('../controllers/blogController');
const router = express.Router();

router.get('/', blogController.getPosts);
router.get('/:id', blogController.getPost);
router.post('/', verifyToken, blogController.createPost);
router.put('/:id', verifyToken, blogController.updatePost);
router.delete('/:id', verifyToken, blogController.deletePost);

module.exports = router;