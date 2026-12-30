# The cadler website: Next.js on Node.
#
#   docker build --build-arg SITE_URL=https://example.org -t cadler-landingpage .
#
# SITE_URL is baked into canonical URLs, the sitemap and the social cards.

FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG SITE_URL
ARG CONTACT_EMAIL
ENV NEXT_PUBLIC_SITE_URL=$SITE_URL \
    NEXT_PUBLIC_CONTACT_EMAIL=$CONTACT_EMAIL \
    NEXT_TELEMETRY_DISABLED=1
RUN test -n "$SITE_URL" || (echo "SITE_URL is required" && exit 1)
RUN pnpm check:messages && pnpm build

# The server with only the packages that it needs (output: "standalone")
FROM node:24-alpine
WORKDIR /app
# Docker sets HOSTNAME to the container's name, which the server would listen at
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
CMD ["node", "server.js"]
