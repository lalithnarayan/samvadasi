FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 python3-pip ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && pip3 install --no-cache-dir --break-system-packages vidyut==0.4.0 pillow

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG NEXT_PUBLIC_STORY_CDN_URL=""
ARG NEXT_PUBLIC_SERVER_URL=""
ENV NEXT_PUBLIC_STORY_CDN_URL=${NEXT_PUBLIC_STORY_CDN_URL}
ENV NEXT_PUBLIC_SERVER_URL=${NEXT_PUBLIC_SERVER_URL}
ENV VIDYUT_URL=http://127.0.0.1:5328
ENV CARD_URL=http://127.0.0.1:5329
ENV NODE_OPTIONS="--no-deprecation --max-old-space-size=6144"

# Build Next.js (database-backed static paths run during deploy/CI when DATABASE_URL is set)
RUN chmod +x /app/scripts/docker-start.sh

EXPOSE 3000
CMD ["/app/scripts/docker-start.sh"]
