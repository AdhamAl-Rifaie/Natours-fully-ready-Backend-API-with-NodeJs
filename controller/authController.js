const{promisify} = require('util');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appErrors');
const { sendEmail } = require('../utils/email');

const signToken = id => {
    return jwt.sign({ id }, process.env.JWT_SECRET , {expiresIn: '90d'} );
}
const createSendToken  =(user , statusCode , res)=>{
    const token = signToken(user._id);
    res.cookie('jwt',token,{
        expires:new Date(Date.now()+process.env.JWT_COOKIE_EXPIRES_IN *24 *60*60*1000),
        httpOnly:true

    })
    user.password = undefined;
    res.status(statusCode).json({ status: 'success',token , data: { user } });
} 
exports.signup = catchAsync(async (req, res) => {
    const newUser = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        passwordConfirm: req.body.passwordConfirm
    });

   createSendToken(newUser, 201,res)
});

exports.login =catchAsync(async(req,res,next)=>{
    const { email, password } = req.body;   
    //check if email and password exist
    if(!email || !password){
        return res.status(400).json({ status: 'fail', message: 'Please provide email and password' });
    }
    //check if user exists and password is correct
    const user = await User.findOne({email}).select('+password');
    const correct = await user.correctPassword(password);
    if (!user || !correct) {
        return res.status(401).json({ status: 'fail', message: 'Incorrect email or password' });
    }
    

    createSendToken(user, 200,res)
});



exports.protect = catchAsync(async(req,res,next)=>{
    //get the token 
    let token;
    if(req.headers.authorization && req.headers.authorization.startsWith('Bearer')){
        token = req.headers.authorization.split(' ')[1];
    }
    if(!token){
        return res.status(401).json({ status: 'fail', message: 'You are not logged in! Please log in to get access.' });
    }

    //vlaidate the token
    const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
    //check if the user still exists 
    const freshUser = await User.findById(decoded.id);
    if(!freshUser){
        return res.status(401).json({ status: 'fail', message: 'The user belonging to this token does no longer exist.' });
    }
    req.user = freshUser;

    //check if the user changed password after the jwt was issued
    freshUser.changedPasswordAfter(decoded.iat)
    next();
})

exports.restrictTo= (...roles) => {
    return (req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return res.status(403).json({ status: 'fail', message: 'You do not have permission to perform this action' });
        }
        next();
    }
}


exports.forgotPassword = catchAsync(async (req, res, next) => {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
        return next(new AppError('No user found with that email', 404));
    }

    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const resetURL = `${req.protocol}://${req.get('host')}/api/v1/users/resetPassword/${resetToken}`;
    const message = `Forgot your password? Submit a PATCH request with your new password and passwordConfirm to: ${resetURL}.\nIf you didn't forget your password, please ignore this email!`;
    try{

        await sendEmail({
            email: user.email,
            subject: 'Your password reset token (valid for 10 minutes)',
            message
        })
        res.status(200).json({
            status: 'success',
            message: 'Token sent to email',
            resetToken
        });
    }catch(err){
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save({ validateBeforeSave: false });
        return next(new AppError('There was an error sending the email. Try again later!', 500));
    }
});

exports.resetPassword = catchAsync(async (req, res, next) => {
    //get usre based token 
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    //check if the token is valid 
    const user =  await User.findOne({passwordResetToken: hashedToken,passwordResetExpires: { $gt: Date.now() }});
    if(!user){
        return next(new AppError('token is expired',400))
    }
    user.password = req.body.password
    user.passwordConfirm = req.body.passwordConfirm
    //update changedpasswordat 
    user.passwordResetToken = undefined
    user.passwordResetExpires = undefined
    await user.save();
    
    createSendToken(user, 200,res)

});

module.exports.updatePassword =catchAsync(async (req,res,next)=>{
    //get the user from collection 
    const user = await User.findById(req.user.id).select('+password');


    //check fif the posted password is correct 
    if(!(await user.correctPassword(req.body.passwordCurrent))) return next(new AppError("the password is not correct",401))
    
    //update the password
    user.password = req.body.password
    user.passwordConfirm = req.body.passwordConfirm
    await user.save()
    //log hte user in with JWT token 
    createSendToken(user, 200,res)

})
