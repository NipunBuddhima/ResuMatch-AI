# =========================================
# Stage 1 - Build Application
# =========================================

FROM node:22-bookworm-slim AS builder

WORKDIR /app

# Native dependency build tools

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Do not download the test MongoDB binary
# while building application images.

ENV MONGOMS_DISABLE_POSTINSTALL=1

# Install dependencies

COPY package.json package-lock.json ./

RUN npm ci --include=dev

# Copy source files

COPY tsconfig*.json ./
COPY src ./src

# Compile TypeScript

RUN npm run build

# Remove development dependencies

RUN npm prune --omit=dev


# =========================================
# Stage 2 - Runtime Image
# =========================================

FROM node:22-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder --chown=node:node \
    /app/package.json ./package.json

COPY --from=builder --chown=node:node \
    /app/node_modules ./node_modules

COPY --from=builder --chown=node:node \
    /app/dist ./dist

# Run as non-root user

USER node

EXPOSE 5000

CMD ["node", "dist/server.js"]