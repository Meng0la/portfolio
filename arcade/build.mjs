import {
  mkdir,
  copyFile,
  stat,
  readdir,
  rm
} from 'node:fs/promises';
import {
  join
} from 'node:path';
import {
  fileURLToPath
} from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const targets = [
  ['node_modules/three/build', 'three', ['three.module.js', 'three.core.js']],
  ['node_modules/sql.js/dist', 'sql', ['sql-wasm.js', 'sql-wasm.wasm', 'sql-asm.js']],
  ['node_modules/pyodide', 'pyodide', ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']]
];
for (const [src, , names] of targets)
  for (const name of names) await stat(join(src, name));
await rm('dist', {
  recursive: true,
  force: true
});
await mkdir('dist', {
  recursive: true
});
await copyFile('index.html', 'dist/index.html');
await mkdir('dist/estudo-de-caso', {
  recursive: true
});
for (const name of ["01-anatomia.webp", "02-pagina-falsa.webp", "03-dados-pendencia.webp", "04-guia-pagamento.webp", "05-pagamento-confirmado.webp", "06-cobranca-pix.webp"]) {
  await copyFile('../public/estudo-de-caso/' + name, 'dist/estudo-de-caso/' + name);
}
for (const [src, dst, names] of targets) {
  await mkdir('dist/vendor/' + dst, {
    recursive: true
  });
  for (const name of names) await copyFile(join(src, name), join('dist/vendor', dst, name));
}
for (const [pkg, folder] of [
    ['three', 'three'],
    ['sql.js', 'sql'],
    ['pyodide', 'pyodide']
  ]) {
  for (const name of await readdir('node_modules/' + pkg)) {
    if (/^licen[cs]e/i.test(name)) await copyFile('node_modules/' + pkg + '/' + name, 'dist/vendor/' + folder + '/' + name);
  }
}
console.log('Pages build complete: all engines are served from the same origin.');
