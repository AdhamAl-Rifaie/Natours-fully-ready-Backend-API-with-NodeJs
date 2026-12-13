// ✅ Correct
const catchAsync = require('../utils/catchAsync');
const User = require('../models/userModel');
const AppError = require('../utils/appErrors')

const filterObj = (obj,...allowedFields)=>{
    const newObj = {}
    Object.keys(obj).forEach(e => {
        if(allowedFields.includes(e)) newObj[e] = obj[e];
    })
    return newObj
}

exports.getMe = (req,res,next)=>{
    req.params.id = req.user.id;
    next();
}
exports.getUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      status: 'fail',
      message: 'No user found with that ID'
    });
  }

  res.status(200).json({
    status: 'success',
    data: {
      user
    }
  });
});

module.exports.updateMe=catchAsync(async(req,res,next)=>{
    if(req.body.password || req.body.passowrdConfirm) return next(new AppError('theer is a route for password use /updatePassword'))

    const filteredBody = filterObj(req.body,'name','email')
    const updatedUser = await User.findByIdAndUpdate(req.user.id,filteredBody,{
    new:true,
    runValidators:true
})
    

        res.status(200).json({
    status:'success',
    user: updatedUser
    })
})

module.exports.deleteMe = catchAsync(async(req,res,next)=>{
    const user = await User.findByIdAndUpdate(req.user.id,{active:false})
    res.status(204).json({
        status:"success",
        data:null
    })
})

exports.getAllUsers = catchAsync(async (req,res)=>{
    const users = await User.find();
    res.status(200).json({status:"success",results:users.length,
        data:{users}})
})
exports.createUser = catchAsync(async (req,res)=>{
    const newUser = await User.create(req.body);
    res.status(201).json({status:"success",data:{user:newUser}})
});
exports.updateUser = catchAsync(async (req,res)=>{
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    res.status(200).json({status:"success",data:{user}})
});
exports.deleteUser = catchAsync(async (req,res)=>{
    await User.findByIdAndDelete(req.params.id);
    res.status(204).json({status:"success",data:null})
});