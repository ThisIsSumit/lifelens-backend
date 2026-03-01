const express = require('express');
const auth = require('../../middlewares/auth');
const rbac = require('../../middlewares/rbac');
const asyncHandler = require('../../utils/asyncHandler');
const { upload } = require('../../utils/upload');
const controller = require('./responder.controller');

const router = express.Router();

router.post('/responders/apply', auth, asyncHandler(controller.applyResponder));
router.post('/responders/certifications', auth, rbac('responder', 'admin'), upload.single('file'), asyncHandler(controller.addCertification));
router.post('/responders/identity-docs', auth, rbac('responder', 'admin'), upload.single('file'), asyncHandler(controller.addIdentityDoc));
router.post('/responders/ethics-agreement', auth, rbac('responder', 'admin'), asyncHandler(controller.acceptEthics));
router.get('/responders/me/status', auth, rbac('responder', 'admin'), asyncHandler(controller.myResponderStatus));
router.get('/responders/nearby', auth, asyncHandler(controller.nearbyResponders));
router.patch('/responders/me/availability', auth, rbac('responder', 'admin'), asyncHandler(controller.updateAvailability));

module.exports = router;
