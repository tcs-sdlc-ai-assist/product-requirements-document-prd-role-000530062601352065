# Stage 1: Build the SPA
FROM node:20-alpine AS build

WORKDIR /app

# Copy dependency manifests first for layer caching
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci || npm install

# Copy source code
COPY . .

# Build the static bundle
RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine

# Copy the built static files
COPY --from=build /app/dist /usr/share/nginx/html

# Copy nginx configuration with SPA fallback
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
