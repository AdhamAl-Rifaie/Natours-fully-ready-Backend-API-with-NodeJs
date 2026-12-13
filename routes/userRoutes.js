// ✅ Correct userRoutes.js
const express = require('express');
const usersController = require('../controller/userController');
const authController = require('../controller/authController');
const reviewController = require('../controller/reviewController');
const multer = require('multer');
const upload = multer({ dest: '../uploads/' });

const usersRouter = express.Router();

usersRouter.post('/signup', authController.signup);
usersRouter.post('/login', authController.login);
usersRouter.post('/forgotPassword', authController.forgotPassword);
usersRouter.patch('/resetPassword/:token', authController.resetPassword);
usersRouter.get('/me', authController.protect, usersController.getMe, usersController.getUser);
usersRouter.patch('/updateMe', authController.protect, upload.single('photo'), usersController.updateMe);
usersRouter.delete('/deleteMe', authController.protect, usersController.deleteMe);


usersRouter.route('/')
    .get(usersController.getAllUsers)
    .post(usersController.createUser)
    .patch(usersController.updateUser)
    .delete(usersController.deleteUser);



module.exports = usersRouter;