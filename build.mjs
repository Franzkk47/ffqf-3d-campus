import {createRequire} from 'node:module'
import {readFile,writeFile} from 'node:fs/promises'
import path from 'node:path'
const require = createRequire(import.meta.url)
const three = path.dirname(require.resolve('three'))
const {outputFiles:[bundle]}=await require('esbuild').build({
  entryPoints:['src/main.js'],bundle:true,write:false,minify:true,target:'es2020',
  legalComments:'inline',nodePaths:[path.resolve(three,'../..')],charset:'utf8'
})
const tpl = await readFile('src/view.html','utf-8')
const projectLicense = await readFile('LICENSE','utf-8')
const license = await readFile(path.join(three,'../LICENSE'),'utf-8')
await writeFile('index.html',tpl.replace('<!--app-->',()=>'<script>/* FFQF 3D Campus\n'+projectLicense+'*/\n/* Three.js\n'+license+'*/\n'+bundle.text.replace(/<\/script/gi,'<\\/script')+'</script>'))
