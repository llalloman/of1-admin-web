# Independent web artifact for FacturaOF1 product frontends.
# The Django backend and production compose remain outside this build.
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . ./

ARG VITE_API_URL=/api
ARG VITE_APP_TARGET=of1-admin
ARG VITE_ENABLE_PWA=false
ARG VITE_FACTURAOF1_URL=http://localhost:5176
ARG VITE_OF1_ADMIN_URL=http://localhost:5177
ARG VITE_FIRMADOR_URL=http://localhost:5178
ARG VITE_FIRMAS_URL=http://localhost:5179
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_APP_TARGET=${VITE_APP_TARGET}
ENV VITE_ENABLE_PWA=${VITE_ENABLE_PWA}
ENV VITE_FACTURAOF1_URL=${VITE_FACTURAOF1_URL}
ENV VITE_OF1_ADMIN_URL=${VITE_OF1_ADMIN_URL}
ENV VITE_FIRMADOR_URL=${VITE_FIRMADOR_URL}
ENV VITE_FIRMAS_URL=${VITE_FIRMAS_URL}

RUN npm run build

FROM node:22-alpine AS runtime

RUN apk add --no-cache nginx

COPY docker/nginx.conf /etc/nginx/http.d/default.conf
COPY docker/api-proxy/proxy.mjs /opt/of1-proxy/proxy.mjs
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1/ || exit 1

CMD ["sh", "-c", "nginx && exec node /opt/of1-proxy/proxy.mjs"]
