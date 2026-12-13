const bookingController = require('../controller/bookingController');
const authController = require('../controller/authController');
const express = require('express');
const bookingRouter = express.Router();


bookingRouter.get('/checkout-session/:tourId', authController.protect, bookingController.getCheckoutSession);

module.exports = bookingRouter;