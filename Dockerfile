FROM node:22-alpine

WORKDIR /app
COPY package.json LICENSE README.md ./
COPY schema ./schema
COPY scripts ./scripts
COPY examples ./examples

RUN chown -R node:node /app
USER node

ENTRYPOINT ["node", "/app/scripts/mcp-server.mjs"]
