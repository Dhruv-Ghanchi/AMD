# NutriSense AI API — Cloud Run Dockerfile

FROM node:20-slim

# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package.json ./
RUN npm install --production

# Copy server source
COPY index.js ./

# Cloud Run injects PORT env var automatically
ENV PORT=8080
EXPOSE 8080

# Start the Express server
CMD ["node", "index.js"]
