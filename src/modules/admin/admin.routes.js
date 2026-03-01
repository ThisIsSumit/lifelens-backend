const express = require('express');
const auth = require('../../middlewares/auth');
const rbac = require('../../middlewares/rbac');
const asyncHandler = require('../../utils/asyncHandler');
const controller = require('./admin.controller');

const router = express.Router();

router.get('/admin/responders/pending', auth, rbac('admin'), asyncHandler(controller.pendingResponders));
router.patch('/admin/responders/:id/approve', auth, rbac('admin'), asyncHandler(controller.approveResponder));
router.patch('/admin/responders/:id/reject', auth, rbac('admin'), asyncHandler(controller.rejectResponder));
router.get('/admin/metrics', auth, rbac('admin'), asyncHandler(controller.adminMetrics));
router.get('/admin/emergencies', auth, rbac('admin'), asyncHandler(controller.adminEmergencies));

module.exports = router;
