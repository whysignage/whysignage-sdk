import esbuild from 'esbuild';

const shared = {
  entryPoints: ['src/index.ts'],
  bundle: true,
  sourcemap: true,
  target: ['es2020'],
};

await Promise.all([
  esbuild.build({
    ...shared,
    format: 'esm',
    outfile: 'dist/whysignage-sdk.esm.js',
  }),
  esbuild.build({
    ...shared,
    format: 'cjs',
    outfile: 'dist/whysignage-sdk.cjs',
  }),
  esbuild.build({
    ...shared,
    format: 'iife',
    globalName: 'WhySignageSDK',
    outfile: 'dist/whysignage-sdk.iife.js',
  }),
]);
