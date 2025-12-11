const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail", // or use another SMTP service
    auth: {
        user: process.env.EMAIL_USER,    
        pass: process.env.EMAIL_PASS      
    }
});

const sendConfirmationEmail = async ({ to, name }) => {
    const mailOptions = {
        from: `"Ooglesoft" <${process.env.EMAIL_USER}>`,
        to: to,
        subject: "We've received your message!",
        html: `
            <p>Hi ${name},</p>
            <p>Thank you for contacting us. We’ve received your message and will get back to you shortly.</p>
            <br/>
            <p>– Team Ooglesoft]</p>
        `
    };

    await transporter.sendMail(mailOptions);
};




module.exports = sendConfirmationEmail;
