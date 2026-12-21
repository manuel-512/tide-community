FROM node:24-alpine
WORKDIR /app
COPY server.mjs provider.mjs LICENSE ./
COPY web/index.html web/app.js web/studio.js web/library.js web/style.css web/wave.svg web/speaker.webp ./web/
ENV TIDE_CONTAINER=1 PORT=4310
USER node
EXPOSE 4310
HEALTHCHECK --interval=30s --timeout=5s --start-period=3s CMD node -e "fetch('http://127.0.0.1:4310/api/config').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.mjs"]