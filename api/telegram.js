const SITE = "https://logistics-academy-bay.vercel.app";

async function sendMessage(chatId, text, keyboard) {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        reply_markup: keyboard
      })
    }
  );

  if (!response.ok) {
    throw new Error("Telegram API error");
  }
}

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({
      status: "online",
      bot: "Logistics Academy PRO"
    });
  }

  if (req.method !== "POST") {
    return res.status(405).end();
  }

  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;

  if (!secret || req.headers["x-telegram-bot-api-secret-token"] !== secret) {
    return res.status(403).end();
  }

  const message = req.body?.message;

  if (!message || message.chat?.type !== "private") {
    return res.status(200).end();
  }

  const chatId = message.chat.id;
  const text = message.text || "";

  const menu = {
    inline_keyboard: [
      [{ text: "🎓 Відкрити академію", url: SITE }],
      [{ text: "👤 Особистий кабінет", url: SITE }],
      [{ text: "📊 Навчальний прогрес", url: SITE }],
      [{ text: "🏆 Досягнення та рейтинг", url: SITE }],
      [{ text: "🚛 Logistics World", url: SITE }],
      [{ text: "📚 Навчання та практика", url: SITE }]
    ]
  };

  try {
    await sendMessage(
      chatId,
      "🎓 Вітаємо в LOGISTICS ACADEMY PRO!\n\n" +
      "Твій шлях від стажера до експерта з логістики.\n\n" +
      "📚 Навчайся\n" +
      "🚛 Виконуй логістичні місії\n" +
      "📈 Розвивай професійні навички\n" +
      "🏆 Отримуй досягнення\n\n" +
      "Обирай потрібний розділ нижче 👇",
      menu
    );

    return res.status(200).end();
  } catch (error) {
    return res.status(500).json({
      error: "Bot request failed"
    });
  }
};
