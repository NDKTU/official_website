# --- build ---
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Адрес API вшивается в сборку. По умолчанию "/v1" — запросы идут через nginx ниже.
ARG VITE_API_URL=/v1
ARG VITE_SITE_URL=/v1
# Ommaviy sayt manzili: admin nusxalaydigan sahifa havolalari uchun
ARG VITE_PUBLIC_SITE_URL=https://nsumt.uz
ENV VITE_API_URL=$VITE_API_URL VITE_SITE_URL=$VITE_SITE_URL VITE_PUBLIC_SITE_URL=$VITE_PUBLIC_SITE_URL
RUN npm run build

# --- serve ---
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
