FROM node:22-alpine

WORKDIR /app

# Install dependencies first (better caching)
COPY package*.json ./
RUN npm install

# Copy the rest of the service
COPY . .

EXPOSE 3004
CMD ["node", "server.js"]
