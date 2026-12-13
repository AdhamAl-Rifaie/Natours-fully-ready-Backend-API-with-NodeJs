const express = require("express");
const morgan = require('morgan');
const path = require('path')
const tourRouter = require('./routes/tourRoutes')
const usersRouter = require('./routes/userRoutes')
const reviewRouter = require('./routes/reviewRoutes')
const bookingRouter = require('./routes/bookingRoutes')

const rateLimit = require('express-rate-limit')
const helmet = require('helmet')
const mongoSanitize = require('express-mongo-sanitize')
const xssClean  = require('xss-clean')
const errorController = require('./controller/errorController')

const pug = require('pug');

const app = express();

app.set('view engine','pug');
app.set('views',path.join(__dirname,'views'))
// MIDDLEWARES

// set Security HTTP
app.use(helmet())

//development logging
app.use(express.static(`${__dirname}/public`));
if(process.env.NODE_ENV ==='development'){

    app.use(morgan('dev'));
    
}

//rate limit for the same IP
const limiter = rateLimit({
    max:100,
    windowMs:60*60*1000,
    message:'you surpassed ur request limit try again in an hour'
})
app.use('/api',limiter)

//body parser, reading data from body into req.body
app.use(express.json({
    limit:'10kb'
}))

//data sanitaiztion against NOSQL query injection
app.use(mongoSanitize());
//Data sanitization against XSS
app.use(xssClean())
//preverent parameter polllution 
//USING app.use(hpp())

app.use((req,res,next)=>{
    console.log('Hello from MIDDLE WARE');
    next()
})
// ROUTES
app.get('/',(req,res)=>{
    res.status(200).render('base')
})

app.use('/api/v1/tours',tourRouter)
app.use('/api/v1/users',usersRouter)
app.use('/api/v1/booking',bookingRouter)
app.use('/api/v1/reviews',reviewRouter)

app.all('*',(req,res,next)=>{
    const err = new Error(`Can't find ${req.originalUrl} on this server!`);
    err.status = 'fail';
    err.statusCode = 404;
        next(err);
});

app.use(errorController);

module.exports = app;