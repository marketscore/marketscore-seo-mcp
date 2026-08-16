# Тонкий коннектор MarketScore SEO: запускает мост mcp-remote к хостовому MCP-серверу.
# Реальная логика и доступ к API Вебмастера, Search Console, Метрики и Topvisor —
# на стороне сервиса (app.marketscore.ru), авторизация по OAuth.
# Контейнер лишь проксирует stdio↔удалённый сервер.
FROM node:20-alpine

WORKDIR /app
COPY package.json ./
COPY bin ./bin

# mcp-remote ставим заранее, чтобы не тянуть на старте (в т.ч. в офлайн-сборке).
RUN npm install -g mcp-remote@0

ENV MARKETSCORE_SEO_MCP_URL=https://app.marketscore.ru/api/mcp/seo

ENTRYPOINT ["node", "bin/cli.mjs"]
