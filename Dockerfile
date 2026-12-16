FROM node:24-bookworm-slim AS node

FROM node AS build
WORKDIR /app/portal
COPY portal/package.json portal/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY presentation /app/presentation
COPY portal ./
RUN npm run build

FROM eclipse-temurin:21-jdk-noble
COPY --from=node /usr/local/bin/node /usr/local/bin/node
WORKDIR /app/portal
COPY --from=build /app/presentation /app/presentation
COPY --from=build /app/portal ./
# uid 1000 is the base image's "ubuntu" user, which is also what Hugging Face Spaces runs as
RUN mkdir -p /app/state /app/downloads .xray-cache \
 && chown -R 1000:1000 /app/state /app/downloads .xray-cache .next
USER 1000
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    PROGRESS_FILE=/app/state/progress.json \
    DOWNLOAD_DIR=/app/downloads
EXPOSE 3000
VOLUME ["/app/state"]
CMD ["node", "node_modules/next/dist/bin/next", "start"]
