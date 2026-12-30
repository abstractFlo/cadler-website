# The cadler landing page as a static site in nginx, and beside it the service of the contact form, which the same
# image starts as `node /contact/main.mts` (docker/stacks/production/docker-compose.yml).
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
RUN pnpm check:messages && pnpm check:contact && pnpm build
# The service with its one package, without pnpm's links
RUN mkdir -p /contact/node_modules && cp contact/main.mts contact/server.mts /contact/ \
 && cp -rL node_modules/nodemailer /contact/node_modules/

FROM nginx:1.29-alpine
# No access log, quiet error log.
RUN sed -i -e '/access_log/d' -e 's#^error_log .*#error_log /var/log/nginx/error.log crit;#' /etc/nginx/nginx.conf \
 && rm -rf /usr/share/nginx/html/*
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
RUN apk add --no-cache libstdc++
COPY --from=build /usr/local/bin/node /usr/local/bin/node
COPY --from=build /contact /contact
