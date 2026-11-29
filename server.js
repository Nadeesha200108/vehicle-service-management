const app=require('./app');
const {pool}=require('./src/db');
const port=Number(process.env.PORT||3000),host=process.env.HOST||'127.0.0.1';
async function start(){
 await pool.query('SELECT 1');
 const server=app.listen(port,host,()=>console.log(`Vehicle Service API running at http://${host}:${port}`));
 server.on('error',async e=>{console.error(e.message); await pool.end(); process.exitCode=1;});
 for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>server.close(async()=>{await pool.end();}));
}
start().catch(async e=>{console.error('Startup failed:',e.code||e.message); await pool.end(); process.exitCode=1;});
