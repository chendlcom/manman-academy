FROM node:22-slim

ENV NODE_ENV=production \
    MANMAN_HOST=0.0.0.0 \
    MANMAN_PORT=8788 \
    MANMAN_DATA_DIR=/data \
    MANMAN_DB_PATH=/data/manman_academy.db \
    MANMAN_ALLOW_UNCLAIMED_DEFAULT=0

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY backend/ /app/backend/
COPY frontend/ /app/frontend/

RUN mkdir -p /data && useradd --create-home --shell /usr/sbin/nologin appuser && chown -R appuser:appuser /data /app
USER appuser

VOLUME ["/data"]
EXPOSE 8788

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8788/api/edu/health').then(r=>r.json()).then(d=>process.exit(d.ok?0:1)).catch(()=>process.exit(1))"

CMD ["./node_modules/.bin/tsx", "backend/src/node-server.ts"]
