# Pokédex — Práctica semana 7 (Angular + PokeAPI + Docker)

Aplicación web desarrollada con **Angular** que consulta la **PokeAPI** y muestra exactamente **10 Pokémon** (ids 1 a 10) en tarjetas con nombre, imagen y descripción. La URL base de la API se configura mediante la variable de entorno `POKEAPI_URL` (archivo `.env`). Todo se empaqueta con **Docker** (imagen multi-etapa con Nginx) y se orquesta con **Docker Compose** en entorno local.

## Cómo ejecutar con Docker

1. Crear el archivo de entorno local a partir de la plantilla:

   ```bash
   copy .env.example .env
   ```

2. Construir la imagen y levantar el contenedor:

   ```bash
   docker compose up -d --build
   ```

3. Abrir la aplicación en el navegador:

   ```text
   http://localhost:8080
   ```

4. Detener el entorno:

   ```bash
   docker compose down
   ```

## Cómo desarrollar sin Docker

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Iniciar el servidor de desarrollo:

   ```bash
   npm start
   ```

3. Abrir `http://localhost:4200`.

> **Importante:** usa siempre `npm start` y `npm run build`. Los scripts `prestart` y `prebuild` ejecutan `scripts/set-env.cjs`, que genera `src/environments/environment.ts` a partir de la variable `POKEAPI_URL` antes de compilar. Si ejecutas `ng serve` o `ng build` directamente, el archivo de entorno podría no existir.

## Variables de entorno

| Variable      | Descripción                                    | Valor por defecto             |
| ------------- | ---------------------------------------------- | ----------------------------- |
| `POKEAPI_URL` | URL base de la PokeAPI consumida por la aplicación | `https://pokeapi.co/api/v2`   |

- `.env.example`: plantilla versionada en el repositorio.
- `.env`: archivo local con el valor real; **no se versiona** (está en `.gitignore`).
- `src/environments/environment.ts`: generado por `scripts/set-env.cjs`; tampoco se versiona.
