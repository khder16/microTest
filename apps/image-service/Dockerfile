# ---------- Builder ----------
FROM node:20-alpine AS builder
WORKDIR /usr/src/app

COPY package*.json ./
COPY nest-cli.json tsconfig*.json ./
RUN npm install

COPY libs ./libs
COPY apps/image-service ./apps/image-service

RUN npm run build:image

# ---------- Runtime ----------
FROM node:20-alpine AS runner
WORKDIR /usr/src/app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev

COPY --from=builder /usr/src/app/dist ./dist

ENV IMAGE_SERVICE_PORT=3003
EXPOSE 3003

CMD ["node", "dist/apps/image-service/main.js"]
