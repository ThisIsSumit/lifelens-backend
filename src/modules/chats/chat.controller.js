const { Types } = require('mongoose');
const Chat = require('./chat.model');
const Message = require('./message.model');
const { ok } = require('../../utils/apiResponse');
const { parseCursorPagination } = require('../../utils/pagination');
const { getIo } = require('../../realtime/socket');
const { addNotificationJob } = require('../../jobs/queue');

const participantsKey = (participants) => participants.map((id) => id.toString()).sort().join(':');

const listChats = async (req, res) => {
  const chats = await Chat.find({ participants: req.user._id }).sort({ lastMessageAt: -1 }).limit(100);
  return res.json(ok({ chats }));
};

const createOrGetChat = async (req, res) => {
  const participants = [req.user._id, new Types.ObjectId(req.body.withUserId)];
  const key = participantsKey(participants);
  const chat = await Chat.findOneAndUpdate(
    { participantsKey: key, relatedEmergencyId: req.body.relatedEmergencyId || null },
    { $setOnInsert: { participants, participantsKey: key, relatedEmergencyId: req.body.relatedEmergencyId || null } },
    { upsert: true, new: true },
  );
  return res.json(ok({ chat }));
};

const getChat = async (req, res) => {
  const chat = await Chat.findById(req.params.chatId);
  return res.json(ok({ chat }));
};

const getChatMessages = async (req, res) => {
  const { limit, cursor } = parseCursorPagination(req.query);
  const query = { chatId: req.params.chatId, isDeleted: false };
  if (cursor) query._id = { $lt: new Types.ObjectId(cursor) };
  const messages = await Message.find(query).sort({ _id: -1 }).limit(limit);
  const nextCursor = messages.length === limit ? messages.at(-1)._id : null;
  return res.json(ok({ messages, nextCursor }));
};

const sendMessage = async (req, res) => {
  const message = await Message.create({
    chatId: req.params.chatId,
    senderId: req.user._id,
    text: req.body.text,
    attachments: req.body.attachments || [],
    deliveredTo: [],
    readBy: [{ userId: req.user._id }],
  });

  const chat = await Chat.findById(req.params.chatId);
  chat.lastMessageId = message._id;
  chat.lastMessageAt = message.createdAt;
  for (const participant of chat.participants) {
    const key = participant.toString();
    if (key !== req.user._id.toString()) {
      chat.unreadCountMap.set(key, (chat.unreadCountMap.get(key) || 0) + 1);
      await addNotificationJob({
        userId: participant,
        type: 'chat_message',
        title: 'New message',
        body: req.body.text?.slice(0, 120) || 'You received an attachment',
        data: { chatId: chat._id.toString(), messageId: message._id.toString() },
      });
    }
  }
  await chat.save();

  const io = getIo();
  if (io) io.to(`chat:${req.params.chatId}`).emit('chat:new', message);

  return res.json(ok({ message }));
};

const markRead = async (req, res) => {
  const chat = await Chat.findById(req.params.chatId);
  chat.unreadCountMap.set(req.user._id.toString(), 0);
  await chat.save();

  await Message.updateMany(
    { chatId: req.params.chatId, 'readBy.userId': { $ne: req.user._id } },
    { $push: { readBy: { userId: req.user._id, readAt: new Date() } } },
  );

  const io = getIo();
  if (io) io.to(`chat:${req.params.chatId}`).emit('chat:read', { chatId: req.params.chatId, userId: req.user._id });

  return res.json(ok(null, 'Messages marked read'));
};

const deleteMessage = async (req, res) => {
  await Message.findOneAndUpdate({ _id: req.params.messageId, senderId: req.user._id }, { isDeleted: true, text: '' });
  return res.json(ok(null, 'Message deleted'));
};

const searchMessages = async (req, res) => {
  const q = req.query.q || '';
  const messages = await Message.find({ $text: { $search: q }, isDeleted: false }).limit(50);
  return res.json(ok({ messages }));
};

module.exports = {
  listChats,
  createOrGetChat,
  getChat,
  getChatMessages,
  sendMessage,
  markRead,
  deleteMessage,
  searchMessages,
};
