# ---------- Etapa 1: compilación ----------
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# La URL de la API se recibe como argumento; el script genera environment.ts al compilar
ARG POKEAPI_URL
ENV POKEAPI_URL=$POKEAPI_URL

RUN npm run build

# ---------- Etapa 2: servidor web ligero ----------
FROM nginx:alpine
COPY --from=build /app/dist/pokedex/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
