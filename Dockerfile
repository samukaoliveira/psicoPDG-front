FROM nginx:alpine
ENV API_UPSTREAM=psicopdg-api:8080
COPY dist/psicopdg-front/browser/ /usr/share/nginx/html/
COPY default.conf.template /etc/nginx/templates/default.conf.template
EXPOSE 80
