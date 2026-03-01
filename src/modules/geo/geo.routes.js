const express = require('express');
const auth = require('../../middlewares/auth');
const asyncHandler = require('../../utils/asyncHandler');
const { ok } = require('../../utils/apiResponse');
const { haversineKm } = require('../../utils/geo');

const router = express.Router();

router.get(
  '/geo/reverse-geocode',
  auth,
  asyncHandler(async (req, res) => {
    const { lat, lng } = req.query;
    return res.json(ok({ lat: Number(lat), lng: Number(lng), address: `Approx address for ${lat},${lng}` }));
  }),
);

router.get(
  '/geo/distance-matrix',
  auth,
  asyncHandler(async (req, res) => {
    const [originLat, originLng] = String(req.query.origin || '').split(',').map(Number);
    const [destinationLat, destinationLng] = String(req.query.destination || '').split(',').map(Number);
    const distanceKm = haversineKm(originLat, originLng, destinationLat, destinationLng);
    return res.json(ok({ distanceKm, durationMinutesEstimate: Math.round((distanceKm / 35) * 60) }));
  }),
);

module.exports = router;
