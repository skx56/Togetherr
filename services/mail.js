import nodemailer from "nodemailer";
import { queue } from "./queue.js";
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
      subject: "Your RelayChat verification code",
      text: "Your code is " + code + ". It expires in five minutes.",
    });
    channel.ack(msg);
  } catch (err) {
    console.error(err.message);
    channel.nack(msg, false, !msg.fields.redelivered);
  }
});
