FROM node:22-alpine

WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY frontend ./frontend
COPY backend/server.js ./backend/server.js

ENV PORT=3000
EXPOSE 3000
CMD ["node", "backend/server.js"]
