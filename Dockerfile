FROM node:24 AS build
WORKDIR /tmp
COPY . .
RUN npm install && npm run build

FROM nginx:alpine
COPY --from=build /tmp/dist/frontend/browser /usr/share/nginx/html
EXPOSE 80
ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
