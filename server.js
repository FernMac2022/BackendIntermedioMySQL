import express from 'express';
import mysql from 'mysql2/promise';
const app = express();
app.use(express.json());
app.use(express.static(new URL('./public', import.meta.url).pathname));
const config = {host:process.env.DB_HOST, port:Number(process.env.DB_PORT || 3306), user:process.env.DB_USER, password:process.env.DB_PASSWORD, dateStrings:true};
const libros = mysql.createPool({...config,database:'Libros'});
const registro = mysql.createPool({...config,database:'Registro'});
const consulta = `SELECT l.*, CONCAT(a.nombre,' ',a.apellidos) AS autor FROM Libros l JOIN Autores a ON a.id_autor=l.id_autor`;
app.get('/api/libros',async(req,res)=>res.json((await libros.query(consulta+' ORDER BY l.id_libro'))[0]));
app.get('/api/libros/:id',async(req,res)=>{
 const id=Number(req.params.id);
 if(!Number.isSafeInteger(id)||id<1) return res.status(400).json({error:'ID inválido'});
 const [rows]=await libros.execute(consulta+' WHERE l.id_libro=?',[id]);
 return rows.length?res.json(rows[0]):res.status(404).json({error:'Libro no encontrado'});
});
app.get('/api/autores',async(req,res)=>res.json((await libros.query('SELECT * FROM Autores ORDER BY id_autor'))[0]));
async function api(path,params={}){
 if(!process.env.IPGEOLOCATION_API_KEY) throw new Error('Configura IPGEOLOCATION_API_KEY en .env');
 const url=new URL('https://api.ipgeolocation.io/v3/'+path);
 url.search=new URLSearchParams({apiKey:process.env.IPGEOLOCATION_API_KEY,...params});
 const response=await fetch(url,{signal:AbortSignal.timeout(15000)});
 if(!response.ok) throw new Error('API externa: HTTP '+response.status);
 return response.json();
}
app.post('/api/horas',async(req,res)=>{
 const ubicacion=await api('ipgeo'); // IP pública de la conexión local
 const lat=Number(ubicacion.location?.latitude), long=Number(ubicacion.location?.longitude);
 if(ubicacion.location?.latitude==null||ubicacion.location?.longitude==null||!Number.isFinite(lat)||!Number.isFinite(long)||Math.abs(lat)>90||Math.abs(long)>180) throw new Error('Coordenadas inválidas');
 const tiempo=await api('timezone',{lat:String(lat),long:String(long)});
 const hora=tiempo.time_zone?.date_time, zona=tiempo.time_zone?.name;
 if(!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(hora)||!zona) throw new Error('Hora inválida de la API');
 const [result]=await registro.execute('INSERT INTO horas (latitud,longitud,hora,zona_horaria) VALUES (?,?,?,?)',[lat,long,hora,zona]);
 res.status(201).json({id:result.insertId,ubicacion:ubicacion.location,latitud:lat,longitud:long,hora,zona_horaria:zona});
});
app.get('/api/horas',async(req,res)=>res.json((await registro.query('SELECT * FROM horas ORDER BY id DESC LIMIT 100'))[0]));
app.use((err,req,res,next)=>{console.error(err.code||err.message);res.status(500).json({error:err.message.startsWith('API externa')||err.message.startsWith('Configura')?err.message:'No se pudo completar la operación'});});
try {await libros.query('SELECT 1');await registro.query('SELECT 1');console.log('Conexión exitosa: Libros y Registro');app.listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.log('http://localhost:'+ (process.env.PORT||3000)));} catch(err){console.error('Error de conexión:',err.code||err.message);await libros.end();await registro.end();process.exitCode=1;}
