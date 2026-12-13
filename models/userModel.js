const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userScehma = new mongoose.Schema({
    name:{
        type:String,
        required:[true,'A user must have a name'],

    },
    email:{
        type:String,
        required:[true,'A user must have an email'],
        unique:true,
        lowercase:true,
        validate: [validator.isEmail, 'Please provide a valid email']
    },
    photo:{
        type:String,
    },
    role:{
        type:String,
        enum:['user','admin','guide','lead-guide'],
        default:'user'
    },

    password:{
        type:String,
        required:[true,'A user must have a password'],
        minlength:8,
        select:false
    },
    passwordConfirm:{
        type:String,    
        required:[true,'A user must confirm his password'],
        validate:{
            validator:function(el){
                return el === this.password;
            },
            message:'Passwords are not the same'
    }
    },
    passwordChangedAt:{
        type:Date
    },
    passwordResetToken:String,
    passwordResetExpires:Date,
    active:{
        type:Boolean,
        default: true,
        select:false
    }
});

userScehma.pre('save', async function() {
    if(!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 12);
    this.passwordConfirm = undefined;
});

userScehma.pre('save', function () {
    if (!this.isModified('password') || this.isNew) return;
    this.passwordChangedAt = Date.now() - 1000;
});
userScehma.pre(/^find/,function(){
    this.find({active:{$ne:false}})
})

userScehma.methods.correctPassword = async function(candidatePassword){
    return await bcrypt.compare(candidatePassword, this.password);
}
userScehma.methods.changedPasswordAfter = function(JWTTimestamp){
    if(this.passwordChangedAt){
    }
    return false
}
userScehma.methods.createPasswordResetToken = function(){
    const resetToken = crypto.randomBytes(32).toString('hex');

    this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    this.passwordResetExpires = Date.now()+10 *60 *1000;
    return resetToken;
}
const User = mongoose.model('User', userScehma);

module.exports = User;