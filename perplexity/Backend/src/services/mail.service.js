import nodemailer from "nodemailer"

export const transporter = nodemailer.createTransport({
    host: "smtp.resend.com",
    port: 465,
    secure: true,
    auth: {
        user: "resend",
        pass: process.env.RESEND_API_KEY
    }
});

transporter.verify()
    .then(() => {
        console.log("email transporter is ready to send email")
    })
    .catch((err) => {
        console.error("email transporter verification failed", err)
    })

export async function sendEmail({ to, subject, html, text }) {
    const mailOptions = {
        from: process.env.GOOGLE_USER || process.env.EMAIL_USER,
        to,
        subject,
        html,
        text
    }

    const details = await transporter.sendMail(mailOptions)
    console.log("Email sent: ", details)
    return details
}
