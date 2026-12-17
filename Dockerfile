# ---------- Etapa 1: compilar ----------
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---------- Etapa 2: ejecutar ----------
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY widget ./widget
COPY conocimiento ./conocimiento
USER node
EXPOSE 8080
CMD ["node", "dist/main.js"]