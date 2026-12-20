import nodemailer from "nodemailer";
import "dotenv/config";

const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: Number(process.env.MAILTRAP_PORT || 2525),
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendWelcomeEmail({ email, username }) {
  const safeName = escapeHtml(username || "Trainer");
  const from = process.env.MAIL_FROM || '"PokéApp" <no-reply@example.local>';

  return transporter.sendMail({
    from,
    to: email,
    subject: "Welcome to PokéSearch",
    text: `Welcome, ${username || "Trainer"}! Your account is ready.`,
    html: `
      <h1>Welcome, ${safeName}!</h1>
      <p>Your account is ready. You can now manage your Pokémon entries and sprites.</p>
    `,
  });
}
