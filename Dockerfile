# syntax=docker.io/docker/dockerfile:1

# Node 20 reached end of life on 2026-04-30 and stopped receiving security
# patches; 24 is the active LTS, supported to 2028-04-30, and matches the
# node24 runtime the deploy workflow's actions now run on.
FROM node:24-alpine AS base

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* .npmrc* ./
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi


# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
# ENV NEXT_TELEMETRY_DISABLED=1

# Set environment variables for build optimization
ENV NEXT_SHARP_PATH=/app/node_modules/sharp
ENV NODE_ENV=production

# `NEXT_PUBLIC_*` values are copied into the JavaScript while it is built, so
# they have to exist *here*. Setting them on the running container is too late:
# `IS_PRODUCTION` was always false in the shipped image, which switched off
# every browser Meta event and the PageView beacon.
ARG NEXT_PUBLIC_APP_ENV
ENV NEXT_PUBLIC_APP_ENV=$NEXT_PUBLIC_APP_ENV
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_API_URL_ADMIN
ENV NEXT_PUBLIC_API_URL_ADMIN=$NEXT_PUBLIC_API_URL_ADMIN
ARG NEXT_PUBLIC_AWS_IMAGE_URL
ENV NEXT_PUBLIC_AWS_IMAGE_URL=$NEXT_PUBLIC_AWS_IMAGE_URL
ARG NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION
ENV NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION=$NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION
ARG NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
ENV NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=$NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
ARG NEXT_PUBLIC_CLARITY_ID
ENV NEXT_PUBLIC_CLARITY_ID=$NEXT_PUBLIC_CLARITY_ID
ARG NEXT_PUBLIC_META_TEST_EVENT_CODE
ENV NEXT_PUBLIC_META_TEST_EVENT_CODE=$NEXT_PUBLIC_META_TEST_EVENT_CODE

RUN \
  if [ -f yarn.lock ]; then yarn run build; \
  elif [ -f package-lock.json ]; then npm run build; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm run build; \
  else echo "Lockfile not found." && exit 1; \
  fi

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
# Uncomment the following line in case you want to disable telemetry during runtime.
# ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy public folder
COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]