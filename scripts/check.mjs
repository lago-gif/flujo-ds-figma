// npm run check: falla si Figma, los tokens, el contrato y el código no dicen lo mismo.
// Manda Figma. Este script no lo ve en directo: lee la lista de lo que hay allí, en figma/.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { OUTPUT, cssName, readTokens } from './tokens.mjs';

const problems = [];
const fail = (title, detail, fix) => problems.push({ title, detail, fix });

const FIX_TOKEN = 'usa un token que exista. Si falta, apúntalo en GAPS.md';
const FIX_CODE = 'corrige el código para que siga el contrato';
const FIX_FIGMA =
  'manda Figma. Si el cambio está hecho en Figma, pide a Claude que lo lleve al contrato, los tokens y el código. Si no, pide que vuelva a leer Figma: la lista está mal';

const read = (file) => readFileSync(file, 'utf8');
function readJson(file) {
  try {
    return JSON.parse(read(file));
  } catch (error) {
    throw new Error(`${file}: ${error.message}`);
  }
}

// 1. tokens.css está al día
function checkGeneratedCss({ css }) {
  const current = existsSync(OUTPUT) ? read(OUTPUT) : '';
  if (current === css) return;
  const currentLines = new Set(current.split('\n'));
  const missing = css.split('\n').filter((line) => !currentLines.has(line));
  const detail = missing.length
    ? [`Falta en ${OUTPUT}:`, ...missing.map((line) => line.trim())]
    : [`${OUTPUT} tiene líneas que no salen de tokens.json, o en otro orden`];
  fail('tokens.css no está al día', detail, 'ejecuta npm run tokens');
}

// 2. Ni colores a mano ni variables que no existen, en todo src/ menos tokens.css
const NAMED_COLORS =
  'aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|dark(?:blue|cyan|goldenrod|gr[ae]y|green|khaki|magenta|olivegreen|orange|orchid|red|salmon|seagreen|slateblue|slategr[ae]y|turquoise|violet)|deeppink|deepskyblue|dimgr[ae]y|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gr[ae]y|green|greenyellow|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|light(?:blue|coral|cyan|goldenrodyellow|gr[ae]y|green|pink|salmon|seagreen|skyblue|slategr[ae]y|steelblue|yellow)|lime|limegreen|linen|magenta|maroon|medium(?:aquamarine|blue|orchid|purple|seagreen|slateblue|springgreen|turquoise|violetred)|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|pale(?:goldenrod|green|turquoise|violetred)|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategr[ae]y|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen';
const COLOR_CODE = /(?<![\w&])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^)]*\)?/gi;
// Los nombres (white, red…) solo cuentan como valor de una propiedad de color, no en un texto.
const COLOR_PROPERTY =
  /(?<![\w-])(?:--[\w-]+|color|background(?:-?color|-?image)?|border(?:-?[a-z]+)*|outline(?:-?color)?|(?:box|text)-?shadow|fill|stroke|[a-z]+-?color)\s*[:=]\s*(["'`{][^"'`]*["'`]?[^"'`,;}]*|[^;}"'`]+)/dgi;
const NAMED = new RegExp(`(?<![\\w-])(?:${NAMED_COLORS})(?![\\w-])`, 'gi');
// «Reserva #1234» en un texto no es un color. stroke="#1234" sí.
const isOrderNumber = (file, code, { 0: hit, index }) =>
  /\.[jt]sx?$/.test(file) && /^#\d+$/.test(hit) && !/["'`[(:]\s*$/.test(code.slice(0, index));

function checkStyles({ tokens }) {
  const variables = new Set([...tokens.keys()].map(cssName));
  const files = readdirSync('src', { recursive: true })
    .map((file) => `src/${file.replaceAll('\\', '/')}`)
    .filter((file) => /\.(css|svg|[jt]sx?)$/.test(file) && file !== OUTPUT);

  for (const file of files) {
    // Vacía los comentarios sin mover nada de sitio.
    const comments = file.endsWith('.css') ? /\/\*[\s\S]*?\*\//g : /\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm;
    const code = read(file).replace(comments, (comment) => comment.replace(/[^\n]/g, ' '));
    const failAt = (index, title) => {
      const line = code.slice(0, index).split('\n').length;
      fail(title, [`${file}, línea ${line}`, code.split('\n')[line - 1].trim()], FIX_TOKEN);
    };

    for (const match of code.matchAll(COLOR_CODE)) {
      if (!isOrderNumber(file, code, match)) failAt(match.index, `Color escrito a mano: ${match[0]}`);
    }
    for (const property of code.matchAll(COLOR_PROPERTY)) {
      for (const match of property[1].matchAll(NAMED)) {
        failAt(property.indices[1][0] + match.index, `Color escrito a mano: ${match[0]}`);
      }
    }
    for (const match of code.matchAll(/var\(\s*(--[\w-]+)/g)) {
      if (!variables.has(match[1])) failAt(match.index, `Variable que no existe: ${match[1]}`);
    }
  }
}

// 3. Las props coinciden en Figma, contrato y código
// Cada lado se traduce a la misma forma: { kind, default, required }.
// kind es la lista de valores ("false, true"), "texto" o "icono".
const kindOf = (values) => values.map(String).sort().join(', ');
const BOOLEAN = kindOf([false, true]);

function propsInContract({ props }) {
  return Object.entries(props).map(([name, { values, type, default: value, required = false }]) => [
    name,
    { kind: values ? kindOf(values) : ({ text: 'texto', icon: 'icono' }[type] ?? type), default: values && String(value), required },
  ]);
}

// Lee "interface ButtonProps { … }" y los valores por defecto de "function Button({ … })".
function propsInCode(name, source) {
  const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  const body = new RegExp(`interface ${name}Props\\b[^{]*\\{([\\s\\S]*?)^\\}`, 'm').exec(code)?.[1];
  const args = new RegExp(`function ${name}\\(\\{([^}]*)\\}`).exec(code)?.[1];
  if (body === undefined || args === undefined) return null;
  return [...body.matchAll(/^\s*(\w+)(\?)?:\s*([^;]+);/gm)].map(([, prop, optional, rawType]) => {
    const type = rawType.trim();
    const values = [...type.matchAll(/['"]([^'"]*)['"]/g)].map((match) => match[1]);
    const known = { boolean: BOOLEAN, string: 'texto', ReactNode: 'icono' }[type];
    const value = new RegExp(`\\b${prop}\\s*=\\s*['"]?([^'",\\s]+)`).exec(args)?.[1];
    return [prop, { kind: values.length ? kindOf(values) : (known ?? type), default: value, required: !optional }];
  });
}

function propsInFigma({ props }) {
  // showIconEnd solo enciende y apaga iconEnd: en código basta con no poner el icono.
  const switches = Object.keys(props)
    .filter((name) => props[name].type === 'INSTANCE_SWAP')
    .map((name) => `show${name[0].toUpperCase()}${name.slice(1)}`);
  return Object.entries(props)
    // state (hover, foco…) solo existe en Figma.
    .filter(([name, { type }]) => name.toLowerCase() !== 'state' && !(type === 'BOOLEAN' && switches.includes(name)))
    .map(([name, { type, values, default: value }]) => {
      if (type === 'TEXT') return [name, { kind: 'texto' }];
      if (type === 'INSTANCE_SWAP') return [name, { kind: 'icono' }];
      return [name, { kind: type === 'BOOLEAN' ? BOOLEAN : kindOf(values), default: String(value) }];
    });
}

function compareProps(component, contractProps, otherProps, place, fix, isOptional = () => false) {
  const contract = Object.fromEntries(contractProps);
  const other = Object.fromEntries(otherProps);
  for (const prop of new Set([...Object.keys(other), ...Object.keys(contract)])) {
    const a = contract[prop];
    const b = other[prop];
    if (!b && isOptional(prop)) continue;
    const differ = (label, inContract, inOther) =>
      fail(
        `${component}: la propiedad "${prop}" no coincide`,
        [`${place}${label}: ${inOther}`, `Contrato${label}: ${inContract}`],
        fix,
      );
    if (!a || !b) {
      differ('', a ? 'existe' : 'no existe', b ? 'existe' : 'no existe');
      continue;
    }
    if (a.kind !== b.kind) differ('', a.kind, b.kind);
    if (a.default !== b.default) differ(', valor por defecto', a.default ?? 'ninguno', b.default ?? 'ninguno');
    // Figma no distingue entre obligatoria y opcional.
    if (b.required !== undefined && a.required !== b.required) {
      const say = (required) => (required ? 'obligatoria' : 'opcional');
      differ('', say(a.required), say(b.required));
    }
  }
}

function checkProps({ tokens }) {
  const figma = readJson('figma/components.json').components;
  const contracts = readdirSync('contracts')
    .filter((file) => file.endsWith('.json'))
    .map((file) => ({ path: `contracts/${file}`, ...readJson(`contracts/${file}`) }));

  for (const contract of contracts) {
    const { path, name, code: file } = contract;
    for (const token of contract.tokens.values) {
      if (!tokens.has(token)) fail(`${name}: el contrato usa una variable que no existe`, [path, token], FIX_TOKEN);
    }

    const inContract = propsInContract(contract);
    const inCode = existsSync(file) ? propsInCode(name, read(file)) : null;
    if (inCode) compareProps(name, inContract, inCode, 'Código', FIX_CODE);
    else fail(`${name}: no encuentro sus propiedades en el código`, [`Busco ${name}Props y ${name} en ${file}`], FIX_CODE);

    // Lo que el contrato no ha sacado de Figma, como loading, puede faltar allí.
    const notFromFigma = (prop) => contract.props[prop].source !== 'figma';
    if (figma[name]) compareProps(name, inContract, propsInFigma(figma[name]), 'Figma', FIX_FIGMA, notFromFigma);
    else fail(`${name}: tiene contrato, pero no está en Figma`, [path, 'figma/components.json'], FIX_FIGMA);
  }

  for (const name of Object.keys(figma)) {
    if (!contracts.some((contract) => contract.name === name)) {
      fail(`${name}: está en Figma, pero no tiene contrato`, ['figma/components.json'], FIX_FIGMA);
    }
  }
  // Sin contrato no habría con qué comparar. Los iconos no tienen props y no lo necesitan.
  for (const file of readdirSync('src/components')) {
    const path = `src/components/${file}`;
    if (!/\.tsx$/.test(file) || /\.stories\.tsx$|^icon-/.test(file)) continue;
    if (!contracts.some((contract) => contract.code === path)) {
      fail('Componente sin contrato', [path], 'crea su contrato en contracts/. Lo aprueba una persona');
    }
  }
}

// 4. Los tokens valen lo mismo que las variables de Figma
// Figma guarda números sin unidad y la opacidad de 0 a 100. Aquí se pasan al formato de tokens.css.
function figmaValue({ type, value }, path, layer) {
  const alias = typeof value === 'string' && value.match(/^\{(.+)\}$/)?.[1];
  if (alias) return `var(${cssName(alias.replaceAll('/', '.'))})`;
  if (type === 'COLOR') return value.toLowerCase();
  if (type === 'STRING') return JSON.stringify(value);
  const group = path.split('/')[layer === 'component' ? 1 : 0];
  if (group === 'opacity') return String(value / 100);
  return group === 'font-weight' ? String(value) : `${value}px`;
}

function checkVariables({ values }) {
  const figma = new Map();
  for (const [layer, variables] of Object.entries(readJson('figma/variables.json').collections)) {
    for (const [path, variable] of Object.entries(variables)) {
      figma.set(`${layer}.${path.replaceAll('/', '.')}`, figmaValue(variable, path, layer));
    }
  }
  for (const token of new Set([...figma.keys(), ...values.keys()])) {
    if (figma.get(token) === values.get(token)) continue;
    fail(
      `El token ${token} no vale lo mismo que en Figma`,
      [`Figma:  ${figma.get(token) ?? 'no existe'}`, `Código: ${values.get(token) ?? 'no existe'}`],
      FIX_FIGMA,
    );
  }
}

// 5. Cada componente usa la letra de sus text styles
// button/label es de Button: se compara con button.css.
const TEXT_PROPERTIES = {
  fontFamily: 'font-family',
  fontSize: 'font-size',
  fontWeight: 'font-weight',
  lineHeight: 'line-height',
  letterSpacing: 'letter-spacing',
};

function checkTextStyles({ tokens }) {
  const path = 'figma/text-styles.json';
  const styles = Object.entries(readJson(path).textStyles).map(([name, { description, ...properties }]) => {
    const variables = {};
    for (const [property, value] of Object.entries(properties)) {
      const token = typeof value === 'string' && value.match(/^\{(.+)\}$/)?.[1].replaceAll('/', '.');
      const title = `El text style ${name} no se puede comparar`;
      if (!TEXT_PROPERTIES[property]) {
        fail(title, [path, `El corrector no conoce la propiedad ${property}`], 'pide a Claude que la añada al corrector');
      } else if (!token) {
        fail(title, [path, `${property}: ${value}, sin variable`], 'enlaza ese valor a una variable en Figma y pide a Claude que vuelva a leerlo');
      } else if (!tokens.has(token)) {
        fail(`El text style ${name} usa una variable que no existe`, [path, `${property}: ${token}`], FIX_FIGMA);
      }
      variables[property] = token ? `var(${cssName(token)})` : String(value);
    }
    return { name, variables };
  });

  for (const file of readdirSync('contracts').filter((name) => name.endsWith('.json'))) {
    const { name, code } = readJson(`contracts/${file}`);
    const cssFile = code.replace(/\.tsx$/, '.css');
    const css = existsSync(cssFile) ? read(cssFile).replace(/\/\*[\s\S]*?\*\//g, '') : '';
    const prefix = `${code.split('/').pop().replace(/\.tsx$/, '')}/`;
    const own = styles.filter((style) => style.name.startsWith(prefix));
    for (const [property, cssProperty] of Object.entries(TEXT_PROPERTIES)) {
      const inFigma = new Set(own.map(({ variables }) => variables[property]).filter(Boolean));
      const declarations = css.matchAll(new RegExp(`(?<![\\w-])${cssProperty}\\s*:\\s*([^;}]+)`, 'g'));
      const inCode = new Set(
        [...declarations]
          // De "var(--x), sans-serif" cuenta la variable; lo demás es la letra de reserva.
          .map(([, value]) => value.match(/^var\(\s*--[\w-]+\s*\)/)?.[0] ?? value.trim())
          .filter((value) => value !== 'inherit'),
      );
      if (kindOf([...inFigma]) === kindOf([...inCode])) continue;
      fail(
        `${name}: ${cssProperty} no coincide con el text style de Figma`,
        [
          `Figma (${own.map((style) => style.name).join(', ') || 'sin text style'}): ${[...inFigma].join(', ') || 'no existe'}`,
          `Código (${cssFile}): ${[...inCode].join(', ') || 'no existe'}`,
        ],
        FIX_FIGMA,
      );
    }
  }
}

try {
  const tokens = readTokens();
  checkGeneratedCss(tokens);
  checkStyles(tokens);
  checkProps(tokens);
  checkVariables(tokens);
  checkTextStyles(tokens);
} catch (error) {
  fail('No se ha podido terminar la comprobación', [error.message], 'corrige ese archivo y vuelve a ejecutar npm run check');
}

for (const { title, detail, fix } of problems) {
  const lines = [...detail, `Qué hacer: ${fix}`];
  console.error(`✗ ${title}\n${lines.map((line) => `    ${line}`).join('\n')}\n`);
  // En GitHub, el mensaje sale además como aviso en el resumen de la ejecución.
  if (process.env.GITHUB_ACTIONS) {
    console.log(`::error::${[title, ...lines].join('\n').replaceAll('%', '%25').replaceAll('\n', '%0A')}`);
  }
}
if (problems.length) {
  console.error(problems.length === 1 ? '1 problema' : `${problems.length} problemas`);
  process.exit(1);
}
console.log('✓ Figma, tokens, contrato y código coinciden');
