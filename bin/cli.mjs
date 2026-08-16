#!/usr/bin/env node
/**
 * Тонкий коннектор к хостовому SEO-MCP-серверу MarketScore.
 * Всё, что он делает — поднимает мост `mcp-remote` к https://app.marketscore.ru/api/mcp/seo.
 * Логика, доступ к API Вебмастера, Search Console, Метрики и Topvisor, а также
 * гейтинг по SEO-подписке — на стороне сервиса.
 *
 * Адрес намеренно НЕ тот же, что у рекламного коннектора: это разные серверы с
 * разными наборами инструментов и разными подписками. Инструменты Директа на
 * SEO-адресе не появляются, и наоборот.
 *
 * Использование:
 *   npx -y marketscore-seo-mcp
 * Переопределить адрес (для разработки): MARKETSCORE_SEO_MCP_URL=... npx -y marketscore-seo-mcp
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const url = process.env.MARKETSCORE_SEO_MCP_URL || "https://app.marketscore.ru/api/mcp/seo";
const args = process.argv.slice(2);

if (args.includes("--version") || args.includes("-v")) {
  const require = createRequire(import.meta.url);
  const pkg = require("../package.json");
  console.log(pkg.version);
  process.exit(0);
}

if (args.includes("--help") || args.includes("-h")) {
  console.log(`marketscore-seo-mcp — MCP-коннектор к MarketScore SEO

Тонкий мост (через mcp-remote) к хостовому SEO-MCP-серверу MarketScore:
  ${url}

Источники данных: Яндекс Вебмастер, Google Search Console, Яндекс Метрика,
Topvisor, Wordstat, PageSpeed Insights и Chrome UX Report.

Даёт в Claude/ChatGPT 21 инструмент. Меняют что-либо только три:
  seo_add_keywords      поставить фразы на проверку позиций
  seo_add_competitors   добавить сайты конкурентов в проект
  seo_request_recrawl   отправить адрес на переобход в Яндексе
Платный запуск проверки позиций и изменение расписания в чат намеренно не
вынесены: они списывают деньги с вашего баланса Topvisor, и цена должна быть
видна на экране до списания.

Использование:
  npx -y marketscore-seo-mcp            запустить коннектор (stdio MCP)
  --version, -v                         показать версию
  --help, -h                            эта справка

Env:
  MARKETSCORE_SEO_MCP_URL               переопределить адрес сервера

Рекламный сервер того же сервиса (Яндекс Директ, VK, Авито, Wordstat):
  https://app.marketscore.ru/api/mcp

Требуется аккаунт MarketScore с действующим SEO-тарифом (7 дней бесплатно):
  https://app.marketscore.ru/seo`);
  process.exit(0);
}

const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const child = spawn(npx, ["-y", "mcp-remote@0", url, ...args], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

child.on("error", (err) => {
  console.error("[marketscore-seo-mcp] не удалось запустить mcp-remote:", err.message);
  process.exit(1);
});
child.on("exit", (code) => process.exit(code ?? 0));
