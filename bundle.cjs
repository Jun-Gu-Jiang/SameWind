// node bundle.cjs — no dependency or server needed.
const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const out = path.join(__dirname,"outputs","同一阵风.html");
let html=read("index.html").replace('<!--styles-->',()=>fs.existsSync(path.join(__dirname,'style.css'))?'<style>'+read('style.css')+'</style>':'');
html=html.replace(/<script src="(\w+\.js)"><\/script>/g,(_,name)=>{
 const code=read(name);
 new Function(code);
 return '<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>';
});
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,html,'utf8');
console.log(out,Buffer.byteLength(html));
