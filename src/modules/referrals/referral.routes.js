const express = require('express');
const auth = require('../../middlewares/auth');
const asyncHandler = require('../../utils/asyncHandler');
const controller = require('./referral.controller');

const router = express.Router();

router.post('/referrals/apply-code', auth, asyncHandler(controller.applyCode));
router.get('/referrals/me', auth, asyncHandler(controller.myReferrals));
router.post('/referrals/invite', auth, asyncHandler(controller.inviteReferral));

module.exports = router;
