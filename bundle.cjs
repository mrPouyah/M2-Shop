const fs = require('node:fs')
const read = file => fs.readFileSync(file,'utf8')
const css = read('style.css').replace(/url\((\w+\.(jpg|ttf))\)/g,(_,file,ext)=>
  'url(data:'+(ext==='jpg'?'image/jpeg':'font/ttf')+';base64,'+fs.readFileSync(file).toString('base64')+')')
const licenses=['Vazirmatn','Nastaliq'].map(name=>read(name+'-OFL.txt')).join('\n')
const html = read('index.html')
  .replace(/src="(\w+\.mp3)"/g,(_,file)=>'src="data:audio/mpeg;base64,'+fs.readFileSync(file).toString('base64')+'"')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace(/<script src="([\w.]+)"><\/script>/g,(_,file)=>'<script>'+read(file)+'</script>')
  .replace('</html>',()=> '<!-- Font licenses\n'+licenses+'\n-->\n</html>')
fs.writeFileSync('Valea-demo.html',html)
fs.writeFileSync('M2-Shop.html',html)

