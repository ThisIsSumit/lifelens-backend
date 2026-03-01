const express = require('express');
const auth = require('../../middlewares/auth');
const asyncHandler = require('../../utils/asyncHandler');
const controller = require('./community.controller');

const router = express.Router();

router.get('/community/feed', auth, asyncHandler(controller.getFeed));
router.get('/community/responders/top', auth, asyncHandler(controller.topResponders));
router.post('/community/follow/:userId', auth, asyncHandler(controller.follow));
router.delete('/community/follow/:userId', auth, asyncHandler(controller.unfollow));
router.get('/community/followers/:userId', auth, asyncHandler(controller.followers));
router.get('/community/following/:userId', auth, asyncHandler(controller.following));

module.exports = router;
