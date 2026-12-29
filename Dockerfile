FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# "true" solo nell'app di staging: include bozze e post futuri
ARG SHOW_DRAFTS=false
ENV SHOW_DRAFTS=$SHOW_DRAFTS
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
