const { Router } = require('express');
const { rateLimit } = require('express-rate-limit');
const auth = require('../controllers/authController');
const posts = require('../controllers/postController');
const users = require('../controllers/userController');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');

const router = Router();

// Slows down password guessing.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Try again in a few minutes.' },
});

router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.post('/auth/signup', authLimiter, auth.signup);
router.post('/auth/login', authLimiter, auth.login);
router.get('/auth/me', requireAuth, auth.me);

router.get('/posts', optionalAuth, posts.getFeed);
router.post('/posts', requireAuth, uploadImage, posts.createPost);
router.delete('/posts/:id', requireAuth, posts.deletePost);
router.get('/posts/:id/image', posts.getImage);

router.get('/posts/:id/likes', posts.getLikes);
router.put('/posts/:id/like', requireAuth, posts.like);
router.delete('/posts/:id/like', requireAuth, posts.unlike);

router.get('/posts/:id/comments', posts.getComments);
router.post('/posts/:id/comments', requireAuth, posts.addComment);

router.put('/users/:id/follow', requireAuth, users.follow);
router.delete('/users/:id/follow', requireAuth, users.unfollow);

module.exports = router;
