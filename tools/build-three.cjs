// Rebuild with Node.js 22, three@0.187.0 and esbuild@0.25.11 installed together.
// Keep classic <script> consumers and Node geometry tests on the same revision.
const fs=require("node:fs"),path=require("node:path");
const deps=process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
const esbuild=require(require.resolve("esbuild",{paths:[deps]}));
const dist=path.dirname(require.resolve("three",{paths:[deps]}));
const pkg=JSON.parse(fs.readFileSync(path.join(dist,"../package.json"),"utf8"));
if(pkg.version!=="0.187.0" || esbuild.version!=="0.25.11")throw Error("Expected Three.js r187 and esbuild 0.25.11");
const license=fs.readFileSync(path.join(dist,"../LICENSE"),"utf8").trim();
const build=esbuild.buildSync({
  entryPoints:[path.join(dist,"three.module.js")],
  format:"iife",globalName:"THREE",bundle:true,minify:true,legalComments:"inline",target:"es2020",
  banner:{js:"/* Three.js r187. See tools/build-three.cjs for the build.\n"+license+"\n*/"},
  footer:{js:'if(typeof module!=="undefined" && module.exports)module.exports=THREE;'},
  write:false,outfile:path.join(__dirname,"../three.min.js")
});
// esbuild emits multiline GLSL literals with the upstream mixed indentation.
const output=build.outputFiles[0];
fs.writeFileSync(output.path,output.text.replace(/^ +(?=\t)/gm,"").replace(/[ \t]+$/gm,""));
