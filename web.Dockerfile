FROM nginx@sha256:713fc2ebfd92e8217db451477182ee91944b123d2b1ee9fd5a8c6e91ca6c3a11

RUN apk upgrade --no-cache

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY src/index.html /usr/share/nginx/html/index.html
COPY src/styles /usr/share/nginx/html/styles
COPY src/js /usr/share/nginx/html/js
COPY src/fonts /usr/share/nginx/html/fonts
COPY build/icon.png /usr/share/nginx/html/icon.png

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
