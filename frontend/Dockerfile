#Build stage
FROM docker.io/golang:1.21-alpine AS builder

WORKDIR /app
COPY server.go .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o server server.go

#UI stage: builds the React app into dist/
FROM docker.io/node:22-alpine AS ui
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
RUN npm run build

#Final stage
FROM scratch

COPY --from=builder /app/server /server
COPY --from=ui /app/dist /static

EXPOSE 8080
ENTRYPOINT ["/server"]