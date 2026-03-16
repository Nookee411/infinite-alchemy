FROM node:22-alpine 

ENV NODE_ENV=development

WORKDIR /app

EXPOSE 8000
RUN yarn
CMD ["pnpm", "run", "dev"]
