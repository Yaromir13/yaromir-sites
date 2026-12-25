// Cloudflare Pages Function: принимает заявку с формы и шлёт её в Telegram.
// Токен бота и chat_id хранятся в секретах Cloudflare (env), не в коде страницы.
export const onRequestPost = async ({ request, env }) => {
  let data = {};
  const ct = request.headers.get("content-type") || "";
  try {
    if (ct.includes("application/json")) {
      data = await request.json();
    } else {
      const fd = await request.formData();
      fd.forEach((v, k) => { data[k] = v; });
    }
  } catch (e) { /* тело не разобрано — оставим пустым */ }

  const clean = (s) => String(s == null ? "" : s).replace(/[\r\n]+/g, " ").trim().slice(0, 800);
  const token = env.TELEGRAM_BOT_TOKEN;
  const chat = env.TELEGRAM_CHAT_ID;

  if (!token || !chat) {
    return json({ ok: false, error: "not_configured" }, 500);
  }

  const text =
    "Заявка с сайта\n" +
    "Имя: " + clean(data.name) + "\n" +
    "Контакт: " + clean(data.contact) + "\n" +
    "Тип: " + clean(data.type) + "\n" +
    "Задача: " + clean(data.task);

  try {
    const r = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text: text, disable_web_page_preview: true })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) return json({ ok: false }, 502);
    return json({ ok: true });
  } catch (e) {
    return json({ ok: false }, 502);
  }
};

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "Content-Type": "application/json" }
  });
}