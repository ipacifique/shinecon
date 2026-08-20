#!/bin/sh
set -e

# Run Prisma migrations
echo "Running Prisma migrations..."
npx prisma db push

# Start the Next.js application
echo "Starting Next.js..."
exec node server.js
