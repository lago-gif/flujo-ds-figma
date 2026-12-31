// Lee tokens/tokens.json (formato DTCG). Lo usan npm run tokens, para generar el CSS, y npm run check, para validarlo.
import { readFileSync } from 'node:fs';

export const SOURCE = 'tokens/tokens.json';
export const OUTPUT = 'src/styles/tokens.css';

// Cada capa solo puede apuntar a la anterior. Solo primitive guarda valores.
const POINTS_TO = { primitive: null, semantic: 'primitive', component: 'semantic' };

export const cssName = (path) => `--${path.replaceAll('.', '-')}`;
const toHex = (channel) => Math.round(channel * 255).toString(16).padStart(2, '0');

// Aplana el árbol: "component.button.radius" -> { $type, $value }
function collect(node, path = [], tokens = new Map()) {
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    const childPath = [...path, key];
    if ('$value' in child) tokens.set(childPath.join('.'), child);
    else collect(child, childPath, tokens);
  }
  return tokens;
}

function rawValue(path, { $type, $value }) {
  if ($type === 'color') {
    const { colorSpace, components, alpha = 1, hex } = $value;
    if (colorSpace !== 'srgb' || components?.length !== 3) throw new Error(`${path}: el color debe ser srgb con 3 componentes`);
    const color = `#${components.map(toHex).join('')}`;
    if (hex !== color) throw new Error(`${path}: "hex" dice ${hex}, pero "components" es ${color}`);
    return alpha < 1 ? color + toHex(alpha) : color;
  }
  if ($type === 'dimension') {
    if (typeof $value.value !== 'number' || !['px', 'rem'].includes($value.unit)) throw new Error(`${path}: falta un número con unidad px o rem`);
    return `${$value.value}${$value.unit}`;
  }
  if ($type === 'fontFamily' && typeof $value === 'string') return JSON.stringify($value);
  if ($type === 'fontWeight' && typeof $value === 'number') return String($value);
  if ($type === 'number' && typeof $value === 'number') return String($value);
  throw new Error(`${path}: tipo o valor no admitido (${$type})`);
}

function cssValue(path, token, tokens) {
  const layer = path.split('.')[0];
  if (!(layer in POINTS_TO)) throw new Error(`${path}: la capa "${layer}" no existe`);
  const target = POINTS_TO[layer];
  if (!target) return rawValue(path, token);

  const alias = typeof token.$value === 'string' && token.$value.match(/^\{(.+)\}$/)?.[1];
  if (!alias?.startsWith(`${target}.`)) throw new Error(`${path}: debe apuntar a un token de ${target}`);
  if (!tokens.has(alias)) throw new Error(`${path}: apunta a ${alias}, que no existe`);
  if (tokens.get(alias).$type !== token.$type) throw new Error(`${path}: no es del mismo tipo que ${alias}`);
  return `var(${cssName(alias)})`;
}

/** Devuelve los tokens, su valor en CSS y cómo debe quedar tokens.css. No escribe nada. */
export function readTokens() {
  const tokens = collect(JSON.parse(readFileSync(SOURCE, 'utf8')));
  const values = new Map([...tokens].map(([path, token]) => [path, cssValue(path, token, tokens)]));
  const lines = [...values].map(([path, value]) => `  ${cssName(path)}: ${value};`);
  return { tokens, values, css: `/* Generado con npm run tokens. No lo edites a mano. */\n:root {\n${lines.join('\n')}\n}\n` };
}
