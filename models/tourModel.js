const mongoose = require('mongoose');
// const User = require('./userModel');
const  tourSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'A tour must have a name'],
   
  },
  duration: {
    type: Number,
    required: [true, 'A tour must have a duration'],
  },

  price: {
    type: Number,
    required: [true, 'A tour must have a price'],
  },

  description: {
    type: String,
    trim: true,
    required: [true, 'A tour must have a description'],
  },
  startLocation:{
    type:{
      type:String,
      default:'Point',
      enum:['Point']
    },
    coordinates:[Number],
    address:String,
    description:String
  },
  locations:[{
    type:{
      type:String,
      default:'Point',
      enum:['Point']
    },
    coordinates:[Number],
    address:String,
    description:String,
    day:Number
  }],
  guides:{
    type: [mongoose.Schema.ObjectId],
    ref: 'User'
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});
tourSchema.index({price:1})
//virtual populate
tourSchema.virtual('reviews',{
  ref:'Review',
  foreignField:'tour',
  localField:'_id'
})
tourSchema.pre(/^find/, function(next){
  this.populate({
    path:'guides',
    select:"-__v -passwordChangedAt -passwordResetToken -passwordResetExpires"
  });
  

});
const Tour = mongoose.model('Tour', tourSchema);


module.exports = Tour;
