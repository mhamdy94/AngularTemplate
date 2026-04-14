# Stage 1: build the Angular app
FROM node:20-alpine AS build
WORKDIR /app

# Keep project name configurable (useful if repo/app name changes)
ARG APP_NAME=boiler-plate

# Avoid git-hook setup inside containers (repo .git is typically not copied anyway)
ENV HUSKY=0

# Install deps first (cache-friendly)
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Copy the rest of the workspace and build
COPY . .
RUN npm run build -- --configuration production \
	&& mkdir -p /out \
	&& if [ -d "dist/${APP_NAME}/browser" ]; then cp -R "dist/${APP_NAME}/browser/." /out/; \
		 elif [ -d "dist/${APP_NAME}" ]; then cp -R "dist/${APP_NAME}/." /out/; \
		 else echo "Build output not found under dist/${APP_NAME}"; ls -la dist || true; exit 1; fi

# Stage 2: serve compiled assets with Nginx (HTTP only; TLS happens outside)
FROM nginx:1.27-alpine AS runtime

# SPA-friendly Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy Angular build output from builder stage
COPY --from=build /out /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
	CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
