const express = require('express');
const auth = require('../../middlewares/auth');
const asyncHandler = require('../../utils/asyncHandler');
const controller = require('./notification.controller');

const router = express.Router();

router.get('/notifications', auth, asyncHandler(controller.listNotifications));
router.post('/notifications/register-token', auth, asyncHandler(controller.registerToken));
router.post('/notifications/unregister-token', auth, asyncHandler(controller.unregisterToken));
router.patch('/notifications/:id/read', auth, asyncHandler(controller.markRead));
router.patch('/notifications/read-all', auth, asyncHandler(controller.markReadAll));

module.exports = router;
