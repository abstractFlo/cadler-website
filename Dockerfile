# The cadler landing page as a static site in nginx.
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

FROM nginx:1.29-alpine
# No access log, quiet error log.
RUN sed -i -e '/access_log/d' -e 's#^error_log .*#error_log /var/log/nginx/error.log crit;#' /etc/nginx/nginx.conf \
 && rm -rf /usr/share/nginx/html/*
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
