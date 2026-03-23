require('dotenv').config({ path: '../.env' });
const TelegramBot = require('node-telegram-bot-api');

const token = process.env.BOT_TOKEN;
const miniAppUrl = process.env.MINI_APP_URL;

if (!token) {
  console.error('BOT_TOKEN not set');
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const name = msg.from.first_name || 'there';

  bot.sendMessage(chatId, `Hey ${name}! Track your expenses with the button below.`, {
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: '💰 Open Budget Tracker',
            web_app: { url: miniAppUrl }
          }
        ]
      ]
    }
  });
});

bot.onText(/\/help/, (msg) => {
  bot.sendMessage(msg.chat.id,
    'Use /start to open the budget tracker.\n\nAll your expenses are stored per your Telegram account — nobody else sees them.'
  );
});

bot.on('polling_error', (err) => {
  console.error('Polling error:', err.message);
});

console.log('Bot is running...');
