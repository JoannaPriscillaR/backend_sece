const nodemailer = require("nodemailer");
require('dotenv').config()
let sendemail=async (email,username)=>{
    //Create a transporter -
    let transporter=await nodemailer.createTransport({
        service:'gmail',
        auth:{
            user:process.env.GMAILUSER,
            pass:process.env.GMAILPASS
        }
    })
    //Compose your message 
      let messageformat={
        from: process.env.GMAILUSER, // sender address
        to: email, // list of recipients
        subject: "ACCOUNT CREATION", // subject line
        text: `Hi,${username} your account is created succesfuly`, // plain text body
        html: `<b>Hi,${username} your account is created succesfuly</b>`, // HTML body
      }
    //send a mail
  await  transporter.sendMail(messageformat)
  console.log("email sent")
}

module.exports=sendemail

