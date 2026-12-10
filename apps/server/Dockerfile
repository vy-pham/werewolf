# Build context: repository root.  docker build -f apps/server/Dockerfile .
FROM node:24-alpine AS build
WORKDIR /repo
RUN corepack enable
COPY . .
RUN pnpm install --frozen-lockfile --filter @werewolf/server... \
  && pnpm --filter @werewolf/server build \
  && pnpm --filter @werewolf/server deploy --prod --legacy /out \
  && cp -r apps/server/dist /out/dist

FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /out .
USER node
EXPOSE 4000
CMD ["node", "dist/main.js"]
