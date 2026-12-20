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
