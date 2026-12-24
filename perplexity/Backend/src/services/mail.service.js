import { Resend } from "resend";

console.log("MAIL SERVICE: RESEND VERSION LOADED");
console.log("RESEND API KEY PRESENT:", Boolean(process.env.RESEND_API_KEY));

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({ to, subject, html, text }) {
    const { data, error } = await resend.emails.send({
        from: "PromptO <onboarding@resend.dev>",
        to: [to],
        subject,
        html,
        text
    });

    if (error) {
        console.error("Email sending failed:", error);
        throw new Error(error.message);
    }

    console.log("Email sent:", data.id);
    return data;
}