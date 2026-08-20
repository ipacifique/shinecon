# Stage 1: Install dependencies
FROM node:18-alpine AS deps
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci

# Stage 2: Build the application
FROM node:18-alpine AS builder
WORKDIR /app

# Copy dependencies
COPY --from=deps /app/node_modules ./node_modules
# Copy all source files
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build the Next.js application
RUN npm run build

# Stage 3: Runner
FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

# We need the prisma CLI and client to run migrations on startup
# It's easiest to just copy the whole node_modules from builder
# Alternatively, copy only what's needed. For simplicity, we copy the builder node_modules
# But standalone output traces most dependencies. Since we run migrations via `start-docker.sh`,
# we need the prisma cli which might not be traced. Let's just install production dependencies.

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/start-docker.sh ./

# Make the start script executable
RUN chmod +x ./start-docker.sh

# Install production dependencies for Prisma
RUN npm install prisma @prisma/client

# Expose the port
EXPOSE 3000

ENV PORT 3000

CMD ["./start-docker.sh"]
