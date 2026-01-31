# ---------- Builder ----------
FROM node:20-alpine AS builder
WORKDIR /usr/src/app

COPY package*.json ./
COPY nest-cli.json tsconfig*.json ./
RUN npm install

COPY libs ./libs
COPY apps/product-service ./apps/product-service

RUN npm run build:product

# ---------- Runtime ----------
FROM node:20-alpine AS runner
WORKDIR /usr/src/app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev


COPY --from=builder /usr/src/app/dist ./dist

ENV PRODUCT_SERVICE_PORT=3002
EXPOSE 3002

CMD ["node", "dist/apps/product-service/main.js"]
