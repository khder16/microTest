# ---------- Builder ----------
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./
COPY nest-cli.json tsconfig*.json ./

RUN npm install

COPY libs ./libs
COPY apps/auth-service ./apps/auth-service

RUN npm run build:auth


# ---------- Runtime ----------
FROM node:20-alpine AS runner

WORKDIR /usr/src/app
ENV NODE_ENV=production

# Copy only production dependencies
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist

ENV AUTH_SERVICE_PORT=3001
EXPOSE 3001

CMD ["node", "dist/apps/auth-service/main.js"]
