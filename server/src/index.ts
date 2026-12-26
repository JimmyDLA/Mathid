import { createApnsSender } from './apns.js';
import { createChatServer } from './chat.js';

const port = Number(process.env.PORT ?? 8080);
const apnsSender = createApnsSender();
const chat = createChatServer({ apnsSender, port });

chat
  .listen(port)
  .then(({ port: boundPort }) => {
    process.stdout.write(`Mathid messenger listening on ${boundPort}\n`);
  })
  .catch((error: unknown) => {
    process.stderr.write(`${String(error)}\n`);
    process.exit(1);
  });
