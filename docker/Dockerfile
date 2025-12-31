FROM node:20-alpine

WORKDIR /usr/src/app

COPY package.json package-lock.json* ./

RUN npm install --production=false

COPY . .

ENV PORT=3000

EXPOSE 3000

CMD ["npm", "run", "start"]


