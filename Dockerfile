FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci

COPY . .
RUN npx prisma generate

EXPOSE 4000

CMD ["npm", "run", "dev"]