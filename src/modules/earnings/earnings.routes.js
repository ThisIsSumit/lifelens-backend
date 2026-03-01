const express = require('express');
const auth = require('../../middlewares/auth');
const rbac = require('../../middlewares/rbac');
const asyncHandler = require('../../utils/asyncHandler');
const controller = require('./earnings.controller');

const router = express.Router();

router.get('/earnings/me/summary', auth, rbac('responder', 'admin'), asyncHandler(controller.getSummary));
router.get('/earnings/me/ledger', auth, rbac('responder', 'admin'), asyncHandler(controller.getLedger));
router.get('/rewards/me', auth, rbac('responder', 'admin'), asyncHandler(controller.getRewards));

module.exports = router;
