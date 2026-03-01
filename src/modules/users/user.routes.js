const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const asyncHandler = require('../../utils/asyncHandler');
const { upload } = require('../../utils/upload');
const controller = require('./user.controller');
const { updateMeSchema, medicalProfileSchema } = require('./user.validation');

const router = express.Router();

router.get('/users/me', auth, asyncHandler(controller.getMe));
router.patch('/users/me', auth, validate(updateMeSchema), asyncHandler(controller.updateMe));
router.delete('/users/me', auth, asyncHandler(controller.deleteMe));
router.post('/users/me/avatar', auth, upload.single('file'), asyncHandler(controller.uploadAvatar));
router.get('/users/:id/public', auth, asyncHandler(controller.getPublicUser));

router.get('/medical-profile/me', auth, asyncHandler(controller.getMedicalProfile));
router.put('/medical-profile/me', auth, validate(medicalProfileSchema), asyncHandler(controller.upsertMedicalProfile));

module.exports = router;
