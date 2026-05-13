# Build Stage
FROM node:22 AS build
WORKDIR /app

COPY FrontEnd/resumeai-frontend/package*.json ./
RUN npm install

COPY FrontEnd/resumeai-frontend/ .
RUN npm run build -- --configuration production

# Production Stage
FROM nginx:alpine
COPY --from=build /app/dist/resumeai-frontend/browser /usr/share/nginx/html
COPY FrontEnd/resumeai-frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
