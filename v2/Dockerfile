# Build from repository root: docker build -f v2/Dockerfile -t fcai-hub-v2 .
FROM node:24-bookworm-slim AS build
WORKDIR /app/v2
COPY v2/package*.json ./
RUN npm ci
COPY v2/ ./
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app/v2
ENV NODE_ENV=production PORT=4173 HOST=0.0.0.0 DB_PATH=/app/v2/storage/hub.sqlite
COPY --from=build --chown=node:node /app/v2/dist ./dist
COPY --chown=node:node v2/server ./server
COPY --chown=node:node data/library.json /app/data/library.json
RUN mkdir -p storage && chown -R node:node storage
USER node
EXPOSE 4173
VOLUME ["/app/v2/storage"]
CMD ["node","server/index.mjs"]
