import './tests/pilot.js'
// Bundle with the same resolver as the offline page, including extensionless imports.
import {createRequire} from 'node:module'
import path from 'node:path'
const require=createRequire(import.meta.url)
const {outputFiles:[js]}=await require('esbuild').build({
  entryPoints:['tests/galleries.js'],bundle:true,write:false,platform:'node',format:'cjs',
  nodePaths:[path.resolve(path.dirname(require.resolve('three')),'../..')]
})
new Function('require',js.text)(require)
