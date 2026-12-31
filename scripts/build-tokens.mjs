// npm run tokens: genera src/styles/tokens.css a partir de tokens/tokens.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { OUTPUT, readTokens } from './tokens.mjs';

try {
  const { tokens, css } = readTokens();
  mkdirSync('src/styles', { recursive: true });
  writeFileSync(OUTPUT, css);
  console.log(`${OUTPUT}: ${tokens.size} tokens`);
} catch (error) {
  console.error(`No se ha generado ${OUTPUT}. ${error.message}`);
  process.exit(1);
}
