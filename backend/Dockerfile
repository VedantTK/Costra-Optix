FROM node:20-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev

COPY src/ ./src/

ENV NODE_ENV=production
ENV PORT=4000

EXPOSE 4000

# Set permissions and switch to production user
RUN chown -R node:node /app
USER node
CMD ["npm", "start"]
