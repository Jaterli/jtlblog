import { readFileSync, appendFileSync } from 'fs';

// Comprueba que responden todas las webs de la sección "En producción".
// Uso: node ./utils/checkLiveProjects.mjs  (sale con código 1 si alguna falla)

const dataFile = "src/data/liveProjects.json";
const TIMEOUT_MS = 15000;
const MAX_ATTEMPTS = 3;
const BASE_DELAY_MS = 2000;

const { groups } = JSON.parse(readFileSync(dataFile, 'utf-8'));
const projects = groups.flatMap(group => group.projects);

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Una petición GET (algunos servidores no aceptan HEAD) siguiendo redirecciones
async function checkOnce(url) {
  const start = Date.now();
  const response = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { 'User-Agent': 'jaterli.com uptime check (+https://jaterli.com/en-produccion/)' },
  });
  // Solo interesa el código de estado: se descarta el cuerpo
  await response.body?.cancel();
  return { status: response.status, ok: response.status < 400, ms: Date.now() - start };
}

// Reintentos con exponential backoff para no dar por caída una web por un fallo puntual
async function check(project) {
  let last;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      last = await checkOnce(project.url);
      if (last.ok) break;
    } catch (error) {
      last = { status: null, ok: false, error: error.cause?.code ?? error.name };
    }
    if (attempt < MAX_ATTEMPTS) await sleep(BASE_DELAY_MS * 2 ** (attempt - 1));
  }
  return { ...project, ...last };
}

const results = await Promise.all(projects.map(check));
const failed = results.filter(result => !result.ok);

for (const r of results) {
  const detail = r.ok ? `${r.status} (${r.ms} ms)` : (r.status ?? r.error);
  console.log(`${r.ok ? '✅' : '❌'} ${r.name.padEnd(32)} ${r.url.padEnd(42)} ${detail}`);
}

// Resumen en la página de la ejecución de GitHub Actions
if (process.env.GITHUB_STEP_SUMMARY) {
  const rows = results.map(r =>
    `| ${r.ok ? '✅' : '❌'} | ${r.name} | ${r.url} | ${r.ok ? `${r.status} · ${r.ms} ms` : (r.status ?? r.error)} |`
  );
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    `## Webs en producción: ${results.length - failed.length}/${results.length} responden`,
    '',
    '| | Proyecto | URL | Resultado |',
    '|---|---|---|---|',
    ...rows,
    '',
  ].join('\n'));
}

if (failed.length > 0) {
  console.error(`\n${failed.length} web(s) no responden: ${failed.map(r => r.name).join(', ')}`);
  process.exit(1);
}
console.log(`\nLas ${results.length} webs responden correctamente.`);
