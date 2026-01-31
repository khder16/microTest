# ---------- Builder ----------
FROM node:20-alpine AS builder
WORKDIR /usr/src/app

# Install dependencies first (better layer caching)
COPY package*.json ./
COPY nest-cli.json tsconfig*.json ./
RUN npm ci

# Copy source (only what’s needed to build the app)
COPY libs ./libs
COPY apps/api-gateway ./apps/api-gateway

# Build only the gateway
RUN npm run build:gateway

# ---------- Runtime ----------
FROM node:20-alpine AS runner
WORKDIR /usr/src/app
ENV NODE_ENV=production

# Install only production deps
COPY package*.json ./
RUN npm install --omit=dev


# Copy compiled dist
COPY --from=builder /usr/src/app/dist ./dist

# App-specific env & ports
ENV API_GATEWAY_PORT=3000
EXPOSE 3000

CMD ["node", "dist/apps/api-gateway/main.js"]
