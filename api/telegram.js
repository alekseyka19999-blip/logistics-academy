const SITE = "https://logistics-academy-bay.vercel.app";

async function sendMessage(chatId, text, keyboard) {
  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();

  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        reply_markup: keyboard
      })
    }
  );

  if (!response.ok) {
    console.error("Telegram API status:", response.status);
    throw new Error("Telegram API error");
  }
}

module.exports = async function handler(req, res) {

  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const secret = (process.env.TELEGRAM_WEBHOOK_SECRET || "").trim();

  if (req.method === "GET") {
    return res.status(200).json({
      status: "online",
      bot: "Logistics Academy PRO",
      version: "1.1",
      tokenConfigured: Boolean(token),
      secretConfigured: Boolean(secret)
    });
  }

  if (req.method !== "POST") {
    return res.status(405).end();
  }

  const received = String(
    req.headers["x-telegram-bot-api-secret-token"] || ""
  ).trim();

  console.log("Webhook diagnostics", {
    tokenConfigured: Boolean(token),
    secretConfigured: Boolean(secret),
    secretLength: secret.length,
    headerReceived: Boolean(received),
    headerLength: received.length,
    secretMatches: Boolean(secret && received === secret)
  });

  if (!secret || received !== secret) {
    return res.status(403).json({
      error: "Webhook verification failed"
    });
  }

  const message = req.body?.message;

  if (!message || message.chat?.type !== "private") {
    return res.status(200).json({
      status: "accepted"
    });
  }

  const chatId = message.chat.id;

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

    console.log("Message sent successfully");

    return res.status(200).json({
      status: "success"
    });

  } catch (error) {

    console.error("Bot request failed");

    return res.status(500).json({
      error: "Bot request failed"
    });
  }
};
