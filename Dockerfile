FROM node:20-alpine

WORKDIR /app

# Use Corepack so pnpm is available without global npm installs.
RUN corepack enable

# Install dependencies first to maximize layer cache reuse.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# Copy source and create a production build.
COPY . .
RUN pnpm build

EXPOSE 4173

# Serve the built app with Vite preview.
CMD ["pnpm", "preview", "--host", "0.0.0.0", "--port", "4173"]
