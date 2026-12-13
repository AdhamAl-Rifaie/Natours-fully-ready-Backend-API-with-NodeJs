const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    review: {
      type: String,
      required: [true, 'Review can not be empty']
    },

    rating: {
      type: Number,
      required: [true, 'Please provide a rating'],
      min: [1, 'Rating must be above 1.0'],
      max: [5, 'Rating must be below 5.0']
    },

    createdAt: {
      type: Date,
      default: Date.now
    },

    tour: {
      type: mongoose.Schema.ObjectId,
      ref: 'Tour',
      required: [true, 'Review must belong to a tour']
    },

    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: [true, 'Review must belong to a user']
    }
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);
reviewSchema.index({ tour: 1, user: 1 }, { unique: true });
// reviewSchema.statics.calcAverageRatings = async function(tourId) {
//   const stats= this.aggerate([
//     {
//       $match:
//       {tour:tourId}
//     },
//     {
//      $group:{
//       _id:'$tour',
//       nRating:{$sum:1},
//       avgRating:{$avg:'$rating'}
//      }
//     }
//   ]);
//   console.log(stats);
// }
// Note: intentionally not auto-populating fields on Review queries here.
// Populating `user` or `tour` should be done explicitly in controllers
// to avoid nested population when virtual-populating `reviews` on `Tour`.
// reviewSchema.post('save', async function(next) {
//   reviewSchema.calcAverageRatings(this.tour);
//   next();
// });
const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;