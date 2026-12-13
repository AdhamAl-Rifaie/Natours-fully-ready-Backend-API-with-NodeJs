const reviewController = require('../controller/reviewController');
const authController = require('../controller/authController');
const express = require('express');
const User = require('../models/userModel');
const router = express.Router({mergeParams:true});

router.route('/')
.get(authController.protect, reviewController.getAllReviews)
.post(authController.protect,authController.restrictTo('user','admin'),reviewController.setTourUserIds, reviewController.createReview);

router.route('/:id')
.get(authController.protect, reviewController.getReview)
.delete(authController.protect,authController.restrictTo('admin'), reviewController.deleteReview)
.patch(authController.protect,authController.restrictTo('user','admin'), reviewController.updateReview);
module.exports = router;