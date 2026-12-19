import { connect } from "amqplib";
export async function queue() {
  const connection = await connect(process.env.AMQP_URL);
  connection.on("close", () => process.exit(1));
  const channel = await connection.createConfirmChannel();
  await channel.assertQueue("codes", { durable: true, messageTtl: 300000 });
  return channel;
}
