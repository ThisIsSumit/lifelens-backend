const express = require('express');
const auth = require('../../middlewares/auth');
const asyncHandler = require('../../utils/asyncHandler');
const { ok } = require('../../utils/apiResponse');

const router = express.Router();

router.get(
  '/aed/nearby',
  auth,
  asyncHandler(async (req, res) => {
    const { lat, lng, radiusKm = 2 } = req.query;
    const mockAeds = [
      { id: 'aed-1', name: 'Mall AED', lat: Number(lat) + 0.001, lng: Number(lng) + 0.001, distanceKm: 0.2 },
      { id: 'aed-2', name: 'Clinic AED', lat: Number(lat) - 0.002, lng: Number(lng) - 0.002, distanceKm: 0.35 },
    ].filter((a) => a.distanceKm <= Number(radiusKm));
    return res.json(ok({ aeds: mockAeds }));
  }),
);

module.exports = router;
