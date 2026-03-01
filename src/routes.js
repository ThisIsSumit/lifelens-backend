const express = require('express');
const { ok } = require('./utils/apiResponse');
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const responderRoutes = require('./modules/responders/responder.routes');
const emergencyRoutes = require('./modules/emergencies/emergency.routes');
const chatRoutes = require('./modules/chats/chat.routes');
const communityRoutes = require('./modules/community/community.routes');
const notificationRoutes = require('./modules/notifications/notification.routes');
const earningsRoutes = require('./modules/earnings/earnings.routes');
const referralRoutes = require('./modules/referrals/referral.routes');
const adminRoutes = require('./modules/admin/admin.routes');
const geoRoutes = require('./modules/geo/geo.routes');
const aedRoutes = require('./modules/aed/aed.routes');

const router = express.Router();

router.get('/health/live', (_req, res) => res.json(ok({ status: 'live' })));
router.get('/health/ready', (_req, res) => res.json(ok({ status: 'ready' })));

router.use(authRoutes);
router.use(userRoutes);
router.use(responderRoutes);
router.use(emergencyRoutes);
router.use(chatRoutes);
router.use(communityRoutes);
router.use(notificationRoutes);
router.use(earningsRoutes);
router.use(referralRoutes);
router.use(adminRoutes);
router.use(geoRoutes);
router.use(aedRoutes);

module.exports = router;
