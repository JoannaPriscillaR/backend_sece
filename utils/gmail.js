const nodemailer = require("nodemailer");

//create the transporter once and reuse it for every email
let transporter
const gettransporter=()=>{
    if(!transporter){
        transporter=nodemailer.createTransport({
            service:'gmail',
            auth:{
                user:process.env.GMAILUSER,
                pass:process.env.GMAILPASS
            }
        })
    }
    return transporter
}

//escape user-provided text before putting it into HTML
const escapehtml=(text)=>String(text)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;')

let sendemail=async (email,username)=>{
    //Compose your message
    let messageformat={
        from: process.env.GMAILUSER, // sender address
        to: email, // list of recipients
        subject: "ACCOUNT CREATION", // subject line
        text: `Hi,${username} your account is created successfully`, // plain text body
        html: `<b>Hi,${escapehtml(username)} your account is created successfully</b>`, // HTML body
    }
    //send a mail
    await gettransporter().sendMail(messageformat)
    console.log("email sent")
}

module.exports=sendemail
module.exports.escapehtml=escapehtml
