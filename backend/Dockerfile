FROM node:22-slim AS base
# o Prisma precisa do OpenSSL para o query engine
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS runtime
ENV NODE_ENV=production
ENV PORT=4000
ENV DATABASE_URL=file:/app/data/financy.db
ENV UPLOAD_DIR=/app/uploads

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate \
  && mkdir -p /app/data /app/uploads \
  && chown -R node:node /app/data /app/uploads

USER node
EXPOSE 4000

# aplica as migrations pendentes e sobe a API
CMD ["npm", "start"]
