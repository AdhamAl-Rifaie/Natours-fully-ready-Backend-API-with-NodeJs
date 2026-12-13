const express = require('express');
const tourRouter = express.Router();
const tourController = require('../controller/tourController');
const authController = require('../controller/authController');
const reviewRouter = require('../routes/reviewRoutes');


// tourRouter
// .route('/:tourId/reviews')
// .post(
//   authController.protect,
//   authController.restrictTo('user'),
//   reviewController.createReview
// );
tourRouter.use('/:tourId/reviews', reviewRouter);

tourRouter.route('/')
.get(authController.protect, tourController.allTours)
.post(authController.protect, authController.restrictTo('admin'),tourController.createTour);



tourRouter
.route('/:id')
.get(tourController.getTour)
.patch(
  authController.protect,
  authController.restrictTo('admin','lead-guide'),
  tourController.updateTour)
.delete(
  authController.protect,
  authController.restrictTo('admin','lead-guide'),
  tourController.deleteTour);
  

tourRouter.route('/tours-within/:distance/center/:latlng/unit/:unit').get(tourController.getToursWithin);

module.exports = tourRouter;