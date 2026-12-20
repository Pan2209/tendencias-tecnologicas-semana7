# PRÁCTICA: APLICACIÓN ANGULAR CON POKEAPI Y DOCKER (POKÉDEX)

## 1. Título

**Desarrollo de una aplicación web con Angular que consume la PokeAPI y muestra diez Pokémon en tarjetas, configurada mediante variables de entorno y empaquetada con Docker y Docker Compose.**

## 2. Tiempo de duración

Pendiente de registrar (minutos).

## 3. Fundamentos

### 3.1. Angular y Angular CLI

Angular es un framework de desarrollo web basado en TypeScript que permite construir aplicaciones de una sola página (SPA) mediante componentes reutilizables. Angular CLI es la herramienta de línea de comandos oficial que genera la estructura del proyecto, gestiona dependencias, ejecuta el servidor de desarrollo y produce la compilación optimizada para producción.

En esta práctica se utilizó Angular CLI para crear el proyecto `pokedex`, sin enrutamiento, con hojas de estilo CSS y sin renderizado en el servidor (SSR), tal como se describe en el procedimiento. Cabe señalar que el equipo disponía de Node.js v22.18.0 y que la versión más reciente de Angular CLI (v22) exige Node.js v22.22.3 o superior; por ello se utilizó Angular CLI v21 (compatible con dicha versión de Node), lo cual no altera la arquitectura ni el procedimiento de la práctica.

### 3.2. Componentes standalone, servicios y HttpClient

Angular moderno utiliza **componentes standalone**, que declaran sus propias dependencias de plantilla y estilos sin necesidad de módulos (`NgModule`). El componente raíz `App` y el componente `PokemonCard` de esta práctica son standalone.

Los **servicios** permiten encapsular la lógica de acceso a datos. El servicio `PokeapiService`, declarado con `@Injectable({ providedIn: 'root' })`, se inyecta en los componentes mediante `inject()` y utiliza el módulo **`HttpClient`** de Angular (registrado con `provideHttpClient()` en `app.config.ts`) para realizar peticiones HTTP GET contra la PokeAPI. Para combinar varias peticiones simultáneas se empleó el operador `forkJoin` de RxJS, y la transformación de la respuesta se hizo con `map`. El estado de la interfaz (lista de Pokémon, carga y error) se gestionó con **señales** (`signal`) y las plantillas usan la sintaxis moderna de control de flujo (`@if`, `@for`).

### 3.3. PokeAPI: endpoints usados

PokeAPI es una API REST pública y gratuita que expone datos del universo Pokémon. En esta práctica se consumieron dos endpoints por cada Pokémon:

- `GET /pokemon/{id}`: proporciona el identificador, el nombre y los sprites (imágenes). Para la imagen se prefirió `sprites.other['official-artwork'].front_default` y, en su defecto, `sprites.front_default`.
- `GET /pokemon-species/{id}`: proporciona las entradas de texto (`flavor_text_entries`) con las descripciones localizadas. Se seleccionó la primera entrada en español (`language.name === 'es'`) y, si no existía, la primera en inglés; si ninguna estaba disponible, se mostró el texto `Sin descripción disponible.`

Se consultaron los **ids 1 a 10** porque corresponden a los primeros diez Pokémon de la Pokédex nacional (de Bulbasaur a Caterpie): es un conjunto pequeño, determinista y suficiente para demostrar el consumo de la API sin saturar las peticiones.

### 3.4. Variables de entorno

Las variables de entorno permiten separar la configuración del código fuente. En esta práctica se definieron tres elementos:

- **`.env`**: archivo local con `POKEAPI_URL=https://pokeapi.co/api/v2`. No se versiona (está en `.gitignore` y en `.dockerignore`).
- **`.env.example`**: plantilla con el mismo contenido, sí versionada, para que otros desarrolladores sepan qué variables configurar.
- **`scripts/set-env.cjs`**: script de Node que lee la variable `POKEAPI_URL` del entorno del proceso (caso Docker) o del archivo `.env` (caso local) y genera `src/environments/environment.ts`.

Angular no lee archivos `.env` por sí solo, porque la aplicación se ejecuta en el navegador y solo recibe los archivos estáticos producidos por la compilación. Por ello se necesita un script que genere el archivo de entorno **antes de compilar**. Este script se ejecuta automáticamente mediante los scripts `prestart` y `prebuild` de `package.json` (se disparan con `npm start` y `npm run build`). El valor de la URL queda **incrustado en el bundle compilado**, de modo que la aplicación funciona en el navegador sin acceder al archivo `.env` en tiempo de ejecución.

### 3.5. Docker y construcción multi-etapa

Docker permite empaquetar la aplicación junto con sus dependencias en imágenes portables. El **Dockerfile multi-etapa** de esta práctica utiliza dos etapas:

1. **Etapa de compilación (`node:22-alpine`)**: instala las dependencias con `npm ci` y compila la aplicación con `npm run build`, generando `dist/pokedex/browser`.
2. **Etapa de ejecución (`nginx:alpine`)**: copia únicamente los archivos estáticos compilados y los sirve con Nginx.

De esta manera, la imagen final no incluye Node.js ni las dependencias de desarrollo, por lo que queda considerablemente más ligera y con menor superficie de ataque.

### 3.6. .dockerignore

El archivo `.dockerignore` excluye del contexto de construcción aquello que no es necesario para generar la imagen: `node_modules` (se reinstala dentro del contenedor con `npm ci`), `dist` (se recompila), el archivo `.env` (la variable se inyecta como argumento de construcción), además de `.git`, documentación y archivos de configuración de editores. Esto reduce el tamaño del contexto enviado al demonio de Docker y evita filtrar configuración local.

### 3.7. Docker Compose: build.args y puertos

Docker Compose orquesta la construcción y ejecución del contenedor mediante el archivo `docker-compose.yml`. La sección `build.args` inyecta el valor de `POKEAPI_URL` (leído automáticamente por Compose desde el `.env` de la carpeta) como argumento de construcción del Dockerfile. La sección `ports` publica el puerto `8080` del equipo anfitrión hacia el puerto `80` del contenedor, de modo que la aplicación queda disponible en `http://localhost:8080`.

**Figura 1. Flujo de construcción y ejecución de la aplicación: desde la configuración en `.env` y la generación del entorno, hasta la compilación multi-etapa con Docker y el consumo de la PokeAPI desde el navegador.**

![Figura 1](img/fig1-arquitectura.png)

## 4. Conocimientos previos

Para desarrollar esta práctica se requieren los siguientes conocimientos:

- Conceptos básicos de HTML, CSS y JavaScript.
- Nociones de TypeScript y programación orientada a objetos.
- Conceptos básicos de Angular: componentes, plantillas y servicios.
- Manejo de la terminal (PowerShell o bash).
- Nociones de peticiones HTTP y APIs REST.
- Conceptos básicos de Docker y contenedores.
- Manejo de variables de entorno y archivos de configuración.
- Uso de un editor de código (Visual Studio Code).
- Navegación web y uso del navegador para verificar aplicaciones.

## 5. Objetivos a alcanzar

### Objetivo general

Crear una aplicación web con Angular que consuma la PokeAPI y muestre exactamente diez Pokémon en tarjetas con nombre, imagen y descripción, gestionando la URL base de la API mediante una variable de entorno definida en un archivo `.env`, y empaquetando todo con Docker (construcción multi-etapa) y Docker Compose en entorno local.

### Objetivos específicos

- Generar el proyecto Angular con Angular CLI, con componentes standalone, `HttpClient` y sintaxis moderna de plantillas.
- Definir la interfaz `Pokemon` con `id`, `name`, `image` y `description`.
- Implementar un servicio que consulte los endpoints `/pokemon/{id}` y `/pokemon-species/{id}` de la PokeAPI para los ids 1 a 10.
- Mostrar en tarjetas el número de Pokémon (`#001`), la imagen, el nombre y la descripción en español.
- Gestionar la URL de la API mediante la variable `POKEAPI_URL` del archivo `.env`, con su plantilla `.env.example` y un script que genere `environment.ts`.
- Crear un `.dockerignore` que excluya `node_modules` y el archivo `.env` del contexto de construcción.
- Crear un `Dockerfile` multi-etapa (Node para compilar y Nginx para servir).
- Orquestar la construcción y ejecución con Docker Compose, publicando la aplicación en el puerto 8080.
- Validar el funcionamiento completo (contenedor activo, respuesta HTTP 200 y diez tarjetas en el navegador) y detener el entorno.

## 6. Equipo necesario

- Computador personal con sistema operativo Windows.
- Node.js v22.18.0 (o superior) y npm 10.9.3.
- Angular CLI v21 (instalado vía `npx`).
- Docker Desktop con Docker Engine y Docker Compose.
- PowerShell como terminal.
- Visual Studio Code como editor de código.
- Navegador web (Microsoft Edge, utilizado también en modo headless para las validaciones).
- Conexión a Internet para descargar dependencias, imágenes de Docker y consultar la PokeAPI.
- Espacio disponible en disco para `node_modules` y las imágenes de Docker.

## 7. Material de apoyo

- Documentación oficial de Angular: https://angular.dev
- Documentación de `HttpClient` en Angular: https://angular.dev/guide/http
- Documentación oficial de PokeAPI: https://pokeapi.co/docs/v2
- Documentación de Docker: construcciones multi-etapa: https://docs.docker.com/build/building/multi-stage/
- Referencia de Dockerfile y archivo `.dockerignore`: https://docs.docker.com/reference/dockerfile/
- Documentación de Docker Compose: especificación `build`: https://docs.docker.com/compose/compose-file/build/
- Imagen oficial de Nginx en Docker Hub: https://hub.docker.com/_/nginx
- Guía de la asignatura.

## 8. Procedimiento

### Paso 1. Crear el proyecto Angular

Dentro de la carpeta de la práctica (`D:\tendencias_tecnologicas\semana_7`), ya creada previamente, se ejecutó el generador de Angular CLI para crear el proyecto `pokedex` en el directorio actual, sin enrutamiento, con CSS y sin SSR:

```powershell
npx -y @angular/cli@21 new pokedex --directory . --routing=false --style=css --ssr=false --skip-git --defaults
```

Se verificó la versión de Node.js con `node -v` (v22.18.0). Dado que Angular CLI v22 exige Node.js v22.22.3 o superior, se utilizó la versión 21 del CLI, compatible con el equipo. El comando generó la estructura completa del proyecto. Al final de la salida se observó que la instalación automática de dependencias falló por un error del resolutor de npm (`Cannot read properties of null (reading 'edgesOut')`), un problema conocido de npm 10.9.3 que se resolvió en el paso siguiente; la creación de archivos sí fue correcta.

Como el generador de Angular CLI 21 nombra los archivos del componente raíz como `app.ts`, `app.html` y `app.css`, se respetaron esos nombres en todo el desarrollo.

**Figura 2. Creación del proyecto Angular con Angular CLI: archivos generados por el comando `ng new` y el error de instalación automática de npm al final de la salida.**

![Figura 2](img/fig2-crear-proyecto.png)

### Paso 2. Instalar las dependencias

Se ejecutó la instalación de dependencias:

```powershell
npm install
```

El comando falló con el mismo error del resolutor de npm (`edgesOut`). Se repitió la instalación desactivando la resolución estricta de dependencias entre pares:

```powershell
npm install --legacy-peer-deps
```

Con este comando se instalaron las 469 paquetes del proyecto y se generó el archivo `package-lock.json`. Posteriormente se comprobó la sincronización del archivo de bloqueo con `npm ci` (comando que utiliza el Dockerfile). En este punto `npm ci` reportó que faltaban unas dependencias opcionales en el bloqueo (`@emnapi/*`), por lo que se regeneró el árbol de dependencias con una versión corregida de npm (`npx -y npm@11 install`) y se volvió a verificar `npm ci`, que terminó correctamente (469 paquetes). Esta verificación es importante porque garantiza que la instalación reproducible dentro del contenedor Docker funcionará igual.

**Figura 3. Instalación de dependencias: `npm install` falla por el error `edgesOut` de npm 10.9.3, se resuelve con `--legacy-peer-deps` y `npm ci` confirma el archivo de bloqueo para Docker.**

![Figura 3](img/fig3-npm-install.png)

### Paso 3. Configurar las variables de entorno

Se creó el archivo `.env` con la URL base de la PokeAPI y su plantilla `.env.example` con el mismo contenido:

```env
POKEAPI_URL=https://pokeapi.co/api/v2
```

Se creó el script `scripts/set-env.cjs`, que lee la variable `POKEAPI_URL` del entorno del proceso (en Docker) o del archivo `.env` (en local) y genera `src/environments/environment.ts`:

```js
const fs = require('fs');
const path = require('path');

function readDotEnv() {
  const file = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(file)) return {};
  const vars = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index === -1) continue;
    vars[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim();
  }
  return vars;
}

// Prioridad: variable de entorno del proceso (Docker) y luego archivo .env (local)
const pokeApiUrl = process.env.POKEAPI_URL || readDotEnv().POKEAPI_URL;

if (!pokeApiUrl) {
  console.error('ERROR: falta la variable POKEAPI_URL (defínela en .env o como variable de entorno).');
  process.exit(1);
}

const dir = path.join(__dirname, '..', 'src', 'environments');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(
  path.join(dir, 'environment.ts'),
  `export const environment = {\n  pokeApiUrl: '${pokeApiUrl}',\n};\n`,
);
console.log('environment.ts generado con POKEAPI_URL =', pokeApiUrl);
```

En `package.json` se agregaron los scripts `prestart` y `prebuild`, que se ejecutan automáticamente antes de `npm start` y `npm run build`:

```json
"scripts": {
  "ng": "ng",
  "prestart": "node scripts/set-env.cjs",
  "start": "ng serve",
  "prebuild": "node scripts/set-env.cjs",
  "build": "ng build",
  "watch": "ng build --watch --configuration development",
  "test": "ng test"
}
```

Finalmente, se agregaron al `.gitignore` las exclusiones de `.env`, `src/environments/environment.ts`, `*.log` y `.angular`, de modo que el archivo de entorno real y el archivo generado nunca se versionen.

**Figura 4. Contenido de los archivos `.env`, `.env.example` y `scripts/set-env.cjs`, responsables de gestionar la variable de entorno `POKEAPI_URL`.**

![Figura 4](img/fig4-env.png)

### Paso 4. Desarrollar la aplicación

Se habilitó `HttpClient` en `src/app/app.config.ts`:

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
  ]
};
```

Se creó la interfaz del modelo en `src/app/models/pokemon.ts`:

```ts
export interface Pokemon {
  id: number;
  name: string;
  image: string;
  description: string;
}
```

Se implementó el servicio `src/app/services/pokeapi.service.ts`, que consulta los ids 1 a 10 con `forkJoin` y construye los objetos `Pokemon` (ver contenido completo en la Figura 5):

```ts
@Injectable({ providedIn: 'root' })
export class PokeapiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.pokeApiUrl.replace(/\/+$/, '');

  getPokemons(count = 10): Observable<Pokemon[]> {
    const ids = Array.from({ length: count }, (_, index) => index + 1);
    return forkJoin(ids.map((id) => this.getPokemonById(id)));
  }

  private getPokemonById(id: number): Observable<Pokemon> {
    return forkJoin({
      detail: this.http.get<PokemonDetail>(`${this.baseUrl}/pokemon/${id}`),
      species: this.http.get<PokemonSpecies>(`${this.baseUrl}/pokemon-species/${id}`),
    }).pipe(
      map(({ detail, species }) => ({
        id: detail.id,
        name: detail.name,
        image:
          detail.sprites.other?.['official-artwork']?.front_default ??
          detail.sprites.front_default ??
          '',
        description: this.extractDescription(species),
      })),
    );
  }
  // ... extractDescription selecciona la descripción en español y normaliza espacios
}
```

Se generó el componente de tarjeta con el CLI (`ng generate component components/pokemon-card`), que recibe el Pokémon con `input.required<Pokemon>()` y muestra el número con formato `#001`, la imagen con `alt` y `loading="lazy"`, el nombre capitalizado por CSS y la descripción:

```html
<article class="pokemon-card">
  <span class="pokemon-card__number">{{ number() }}</span>
  <img class="pokemon-card__image" [src]="pokemon().image" [alt]="pokemon().name" loading="lazy" />
  <h2 class="pokemon-card__name">{{ pokemon().name }}</h2>
  <p class="pokemon-card__description">{{ pokemon().description }}</p>
</article>
```

El componente raíz `App` gestiona las señales `pokemons`, `loading` y `error`, llama a `getPokemons()` al iniciar y renderiza las tarjetas con `@for (pokemon of pokemons(); track pokemon.id)`. Los estilos definen una cuadrícula responsiva (`repeat(auto-fill, minmax(230px, 1fr))`), tarjetas con borde redondeado y sombra al `hover`, con soporte de modo claro y oscuro mediante `prefers-color-scheme`. Se eliminó el contenido de ejemplo de la plantilla.

La compilación se verificó con:

```powershell
npm run build
```

El comando ejecutó `prebuild` (generando `environment.ts`) y `ng build` sin errores, y produjo la salida en `dist/pokedex/browser`.

**Figura 5. Estructura del proyecto y contenido del servicio `pokeapi.service.ts`, que consulta los endpoints de la PokeAPI para los ids 1 a 10.**

![Figura 5](img/fig5-codigo.png)

### Paso 5. Crear el archivo .dockerignore

Se creó `.dockerignore` en la raíz del proyecto para excluir del contexto de construcción los archivos innecesarios y sensibles:

```text
node_modules
dist
.angular
.env
.git
.gitignore
informe
audio
*.log
.vscode
Dockerfile
docker-compose.yml
README.md
```

**Figura 6. Contenido del archivo `.dockerignore`, que excluye `node_modules` y el archivo `.env` del contexto de construcción de Docker.**

![Figura 6](img/fig6-dockerignore.png)

### Paso 6. Crear el Dockerfile multi-etapa

Se creó el `Dockerfile` con dos etapas: la primera compila la aplicación con Node y la segunda la sirve con Nginx:

```dockerfile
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
```

La URL de la API se recibe como argumento de construcción (`ARG POKEAPI_URL`) y se exporta como variable de entorno del proceso, de modo que `scripts/set-env.cjs` la utiliza al generar `environment.ts` durante `npm run build`. La ruta `dist/pokedex/browser` se confirmó con `ls dist` tras la compilación local.

**Figura 7. Contenido del `Dockerfile` con la etapa de compilación (`node:22-alpine`) y la etapa de ejecución (`nginx:alpine`).**

![Figura 7](img/fig7-dockerfile.png)

### Paso 7. Crear el archivo docker-compose.yml

Se creó `docker-compose.yml` para orquestar la construcción y ejecución del servicio:

```yaml
services:
  pokedex:
    build:
      context: .
      args:
        POKEAPI_URL: ${POKEAPI_URL}
    container_name: pokedex_app
    restart: unless-stopped
    ports:
      - "8080:80"
```

Compose lee automáticamente el archivo `.env` de la carpeta y sustituye `${POKEAPI_URL}` en la sección `build.args`, que a su vez se inyecta en el Dockerfile. El puerto `8080` del equipo se publica hacia el puerto `80` del contenedor (el puerto 8080 estaba libre en el equipo, por lo que no fue necesario cambiarlo).

**Figura 8. Contenido del archivo `docker-compose.yml` con la construcción por argumentos y la publicación del puerto 8080.**

![Figura 8](img/fig8-docker-compose.png)

### Paso 8. Construir y ejecutar el contenedor

Antes de ejecutar los comandos fue necesario iniciar Docker Desktop, ya que el demonio de Docker no estaba en ejecución. Una vez disponible, se construyó la imagen y se levantó el contenedor en segundo plano:

```powershell
docker compose up -d --build
```

La construcción ejecutó las dos etapas del Dockerfile: `npm ci` instaló 472 paquetes dentro del contenedor, `npm run build` generó el `environment.ts` con `POKEAPI_URL = https://pokeapi.co/api/v2` y compiló la aplicación, y la segunda etapa copió `dist/pokedex/browser` a la imagen de Nginx. Se creó la red `semana_7_default` y el contenedor `pokedex_app`. El estado se verificó con:

```powershell
docker compose ps
```

mostrando el contenedor `pokedex_app` en estado `Up` con la publicación `0.0.0.0:8080->80/tcp`.

**Figura 9. Ejecución de `docker compose up -d --build` (salida de la construcción con el progreso de descarga de capas abreviado) y verificación del estado con `docker compose ps`.**

![Figura 9](img/fig9-compose-up.png)

### Paso 9. Validar el funcionamiento

Se realizaron las siguientes comprobaciones con el contenedor en ejecución:

1. `docker compose ps` confirmó que `pokedex_app` está en estado `Up`.
2. `curl -I http://localhost:8080` devolvió `HTTP/1.1 200 OK` (servidor nginx).
3. Se comprobó que la URL de la API quedó incrustada en el compilado con `docker compose exec pokedex sh -c "grep -rl 'pokeapi.co' /usr/share/nginx/html"`, que devolvió `/usr/share/nginx/html/main-FNS4AWGQ.js`.
4. La API respondió correctamente: `https://pokeapi.co/api/v2/pokemon/1` y `https://pokeapi.co/api/v2/pokemon-species/1` devolvieron `200`.
5. Se abrió `http://localhost:8080` en un navegador headless (Microsoft Edge) y se contaron los elementos `app-pokemon-card`: se obtuvieron **exactamente 10** tarjetas (Bulbasaur, Ivysaur, Venusaur, Charmander, Charmeleon, Charizard, Squirtle, Wartortle, Blastoise y Caterpie), con sus imágenes cargadas y sus descripciones en español.

Dado que Angular renderiza en el navegador, el contenido de las tarjetas no puede verificarse con `curl`; la comprobación visual se hizo con el navegador.

**Figura 10. Aplicación en ejecución en `http://localhost:8080` con las 10 tarjetas de Pokémon (nombre, imagen, número y descripción).**

![Figura 10](img/fig10-navegador.png)

### Paso 10. Detener el entorno

Para finalizar la práctica se detuvo y eliminó el contenedor y la red creados por Compose:

```powershell
docker compose down
```

El comando detuvo y eliminó el contenedor `pokedex_app` y la red `semana_7_default`. Una comprobación posterior con `docker compose ps` no mostró servicios en ejecución, dejando el entorno detenido.

**Figura 11. Ejecución de `docker compose down`: detección y eliminación del contenedor y de la red del proyecto, con el entorno detenido.**

![Figura 11](img/fig11-compose-down.png)

## 9. Resultados esperados

Mediante el desarrollo de esta práctica se obtuvo una aplicación Angular funcional, configurada mediante variables de entorno y desplegada con Docker. Los resultados verificados fueron:

1. Creación del proyecto Angular `pokedex` con Angular CLI (Figura 2).
2. Instalación de dependencias con `package-lock.json` verificado mediante `npm ci` (Figura 3).
3. Definición de `POKEAPI_URL` en `.env` y `.env.example`, con generación automática de `environment.ts` (Figura 4).
4. Implementación del modelo `Pokemon` y del servicio que consulta los endpoints de la PokeAPI para los ids 1 a 10 (Figura 5).
5. Compilación correcta de la aplicación con `npm run build`, con salida en `dist/pokedex/browser`.
6. Exclusión de `node_modules` y del `.env` del contexto de construcción con `.dockerignore` (Figura 6).
7. Construcción de la imagen multi-etapa con Node para compilar y Nginx para servir (Figura 7).
8. Orquestación con Docker Compose, con `POKEAPI_URL` como argumento de construcción y publicación del puerto 8080 (Figura 8).
9. Construcción y ejecución del contenedor `pokedex_app` en estado `Up`, con respuesta HTTP `200` en `http://localhost:8080` y la URL de la API incrustada en el compilado (Figura 9).
10. Visualización de exactamente 10 tarjetas con nombre, imagen y descripción en español (Figura 10).
11. Detección y eliminación del contenedor con `docker compose down`, dejando el entorno detenido (Figura 11).

## 10. Conclusiones

Esta práctica permitió comprender la importancia de separar la configuración del código fuente: al definir la URL de la PokeAPI en un archivo `.env` y generar el entorno antes de compilar, la aplicación resulta portable y no contiene valores sensibles ni direcciones escritas a mano. La construcción multi-etapa con Docker demostró cómo una imagen final basada únicamente en Nginx es considerablemente más ligera que una imagen con toda la toolchain de compilación. El uso de Docker Compose, con `build.args` y la publicación de puertos, facilitó orquestar todo el proceso con unos pocos comandos reproducibles. Finalmente, el manejo del archivo `.dockerignore` y del archivo de bloqueo de npm garantiza que la construcción sea rápida, consistente y replicable en cualquier equipo.

## 11. Bibliografía

Angular. (s. f.). *Angular*. https://angular.dev

Angular. (s. f.). *HTTP client*. Angular Documentation. https://angular.dev/guide/http

Docker, Inc. (s. f.). *Multi-stage builds*. Docker Documentation. https://docs.docker.com/build/building/multi-stage/

Docker, Inc. (s. f.). *Dockerfile reference*. Docker Documentation. https://docs.docker.com/reference/dockerfile/

Docker, Inc. (s. f.). *Compose Build specification*. Docker Documentation. https://docs.docker.com/compose/compose-file/build/

Docker, Inc. (s. f.). *nginx - Official Image*. Docker Hub. https://hub.docker.com/_/nginx

PokeAPI. (s. f.). *PokéAPI documentation*. https://pokeapi.co/docs/v2
