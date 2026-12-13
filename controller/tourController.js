const mongoose = require('mongoose');
const Tour = require('../models/tourModel');
const fs = require('fs');
const OverviewTemplate = fs.readFileSync(`${__dirname}/../templates/overview.html`, 'utf-8');
const cardsTemplate = fs.readFileSync(`${__dirname}/../templates/cards.html`, 'utf-8');
const productTemplate = fs.readFileSync(`${__dirname}/../templates/product.html`, 'utf-8');
const catchAsync = require('../utils/catchAsync');
const factory = require('./handlerFactory');

function replaceTemplate(template, data) {
    let output = template.replace(/{%PRODUCTNAME%}/, data.name);
    output = output.replace(/{%IMAGE%}/, data.image);
    output = output.replace(/{%PRICE%}/, data.price);
    output = output.replace(/{%ID%}/, data._id);
    output = output.replace(/{%QUANTITY%}/, data.quantity);
    output = output.replace(/{%FROM%}/g, data.from);
    output = output.replace(/{%NUTRI%}/g, data.nutrients);
    output = output.replace(/{%PRICE%}/g,data.price)
    output = output.replace(/{%DESCRIPT%}/g, data.description);
    return output;
}




exports.allTours = catchAsync(async (req, res, next) => {
  const queryObj = { ...req.query };

  const excludedFields = ['page', 'sort', 'limit', 'fields'];
  excludedFields.forEach(el => delete queryObj[el]);

  const query = Tour.find();

  query.find(queryObj);

  const tours = await query;

  res.status(200).json({
    status: 'success',
    results: tours.length,
    data: { tours }
  });
});

exports.getTour = factory.getOne(Tour, { path: 'reviews' });

exports.updateTour = factory.updateOne(Tour);

exports.createTour = factory.createOne(Tour);

// exports.deleteTour = catchAsync(async (req, res,next) => {
  
//     const tour = await Tour.findByIdAndDelete(req.params.id);
    
//     if (!tour) {
//       return res.status(404).json({ status: 'fail', message: 'Tour not found' });
//     }
//     res.status(204).json({ status: 'success', data: null });
  
// });

exports.deleteTour = factory.deleteOne(Tour);

exports.getToursWithin = catchAsync(async (req, res, next) => {
  const{distance, latlng,unit}= req.params;
  const[lat,lng]=latlng.split(',');
  if(!lat || !lng){
    next(new AppError('Please provide latitude and longitude in the format lat,lng',400));
  }
  console.log(distance, lat, lng, unit);
  const radius  = unit === 'mi' ? distance / 3963.2 : distance / 6378.1;
const tour = await Tour.find({startLocation:{$geoWithin:{$centerSphere:[[lng,lat],radius]}}});
res.status(200).json({
  status:'success',
  results: tour.length,
  data:{tour}
 })
})