const nodemailer = require('nodemailer');

module.exports.sendEmail = async options =>{
    const transporter = nodemailer.createTransport({
        host:process.env.EMAIL_HOST,
        port:process.env.EMAIL_PORT,
        auth:{
            user:process.env.EMAIL_USERNAME,
            pass:process.env.EMAIL_PASSWORD
        }
    })

    const emailOptions = {
        from: 'Adham <adham@gmail.com>',
        to: options.email,
        subject: options.subject,
        text: options.message,
        
    }

    await transporter.sendMail(emailOptions)

}