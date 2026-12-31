import { createApnsSender } from './apns.js';
import { createChatServer } from './chat.js';
import { createEmailAlertSender } from './emailAlert.js';

const port = Number(process.env.PORT ?? 8080);
const apnsSender = createApnsSender();
const emailAlertSender = createEmailAlertSender();
const chat = createChatServer({ apnsSender, emailAlertSender, port });

chat
  .listen(port)
  .then(({ port: boundPort }) => {
    process.stdout.write(`Mathid messenger listening on ${boundPort}\n`);
  })
  .catch((error: unknown) => {
    process.stderr.write(`${String(error)}\n`);
    process.exit(1);
  });
