import nodemailer from "nodemailer";
import { queue } from "./queue.js";
function emailHtml(code) {
  return `<div style="background:#f6f5ef;padding:40px 16px;font:16px Arial;color:#1c1b20"><div style="max-width:420px;margin:auto;background:#fff;padding:36px;border-radius:22px"><strong style="font-size:26px;letter-spacing:-1px">Chattr<span style="color:#7654df">.</span></strong><h2>Your sign-in code</h2><div style="background:#e8e1ff;padding:18px;text-align:center;font:bold 32px monospace;letter-spacing:5px;border-radius:12px">${code}</div><p>Enter this code in Chattr within five minutes. Never share it with anyone.</p><p style="color:#666;font-size:13px">If you didn't request a code, you can ignore this email.</p></div></div>`;
}
const transport = nodemailer.createTransport(process.env.SMTP_URL);
const channel = await queue();
await channel.prefetch(1);
await channel.consume("codes", async (msg) => {
  if (!msg) return;
  const { email, code } = JSON.parse(msg.content);
  try {
    await transport.sendMail({
      from: process.env.MAIL_FROM,
      to: email,
      subject: "Your Chattr verification code",
      html: emailHtml(code),
      text: "Your code is " + code + ". It expires in five minutes.",
    });
    channel.ack(msg);
  } catch (err) {
    console.error(err.message);
    channel.nack(msg, false, !msg.fields.redelivered);
  }
});
