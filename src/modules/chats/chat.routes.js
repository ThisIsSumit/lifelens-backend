const express = require('express');
const auth = require('../../middlewares/auth');
const asyncHandler = require('../../utils/asyncHandler');
const controller = require('./chat.controller');

const router = express.Router();

router.get('/chats', auth, asyncHandler(controller.listChats));
router.post('/chats', auth, asyncHandler(controller.createOrGetChat));
router.get('/chats/:chatId', auth, asyncHandler(controller.getChat));
router.get('/chats/:chatId/messages', auth, asyncHandler(controller.getChatMessages));
router.post('/chats/:chatId/messages', auth, asyncHandler(controller.sendMessage));
router.post('/chats/:chatId/read', auth, asyncHandler(controller.markRead));
router.delete('/messages/:messageId', auth, asyncHandler(controller.deleteMessage));
router.get('/messages/search', auth, asyncHandler(controller.searchMessages));

module.exports = router;
