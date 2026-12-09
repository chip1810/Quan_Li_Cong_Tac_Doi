FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json ./
COPY apps/web/package.json apps/web/package.json
COPY apps/server/package.json apps/server/package.json
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build && mkdir -p /app/data && chown -R node:node /app/data
USER node
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3001 DEMO_MODE=false COOKIE_SECURE=true DATA_DIR=/app/data
EXPOSE 3001
VOLUME ["/app/data"]
CMD ["npm","start"]
