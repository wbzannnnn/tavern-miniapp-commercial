const http=require('http'), fs=require('fs'), path=require('path');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.png':'image/png'};
http.createServer((req,res)=>{
 let pathname; try { pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch { res.writeHead(400); return res.end(); }
 if(pathname==='/admin' || pathname==='/admin/') pathname='/apps/admin-web/index.html';
 else if(pathname.startsWith('/admin/')) pathname='/apps/admin-web/'+pathname.slice(7);
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!file.startsWith(root+path.sep)|| !['.html','.js','.css','.jpg','.png'].includes(path.extname(file)) || !(path.dirname(file)===root || file.startsWith(path.join(root,'assets')+path.sep) || file.startsWith(path.join(root,'apps/admin-web')+path.sep))){res.writeHead(404);return res.end();}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.setHeader('Content-Type',types[path.extname(file)]);res.end(data);});
}).listen(48180,'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:48180'));
