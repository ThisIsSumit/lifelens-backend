const express = require('express');
const auth = require('../../middlewares/auth');
const rbac = require('../../middlewares/rbac');
const asyncHandler = require('../../utils/asyncHandler');
const controller = require('./emergency.controller');

const router = express.Router();

router.post('/emergencies', auth, rbac('user', 'admin'), asyncHandler(controller.createEmergency));
router.get('/emergencies/:id', auth, asyncHandler(controller.getEmergency));
router.get('/emergencies/me', auth, asyncHandler(controller.getMyEmergencies));
router.post('/emergencies/:id/broadcast', auth, rbac('admin', 'responder'), asyncHandler(controller.broadcastEmergency));
router.post('/emergencies/:id/accept', auth, rbac('responder', 'admin'), asyncHandler(controller.acceptEmergency));
router.post('/emergencies/:id/reject', auth, rbac('responder', 'admin'), asyncHandler(controller.rejectEmergency));
router.patch('/emergencies/:id/status', auth, asyncHandler(controller.updateEmergencyStatus));
router.post('/emergencies/:id/location', auth, asyncHandler(controller.updateEmergencyLocation));
router.post('/emergencies/:id/rating', auth, rbac('user', 'admin'), asyncHandler(controller.rateEmergency));
router.post('/emergencies/:id/treatment-log', auth, rbac('responder', 'admin'), asyncHandler(controller.addTreatmentLog));

module.exports = router;
