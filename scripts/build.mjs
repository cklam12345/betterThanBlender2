import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
await mkdir('output', { recursive: true });
const server = spawn(process.execPath, ['node_modules/sculta-3d/bin/sculta-mcp.mjs', '--root', root], { cwd: root, stdio: ['pipe','pipe','inherit'] });
let next = 0;
const pending = new Map();
const transcript = [];
createInterface({ input: server.stdout }).on('line', line => {
  const reply = JSON.parse(line);
  const waiter = pending.get(reply.id);
  if (waiter) { pending.delete(reply.id); waiter(reply); }
});
server.on('exit', code => { for (const resolve of pending.values()) resolve({error:{message:`Server exited: ${code}`}}); pending.clear(); });
async function rpc(method, params) {
  const id = ++next;
  const reply = await new Promise(resolve => {
    pending.set(id, resolve);
    server.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');
  });
  if (reply.error) throw new Error(JSON.stringify(reply.error));
  return reply.result;
}
async function tool(name, args) {
  const result = await rpc('tools/call', {name, arguments:args});
  const content = result.content?.filter(item => item.type === 'text') ?? [];
  transcript.push({ tool: name, arguments: args, result: {...result,content} });
  if (result.isError) throw new Error(JSON.stringify(content));
  return content.map(item=>item.text).join('\n');
}
const timeout = setTimeout(()=>{ console.error('MCP build timed out'); server.kill(); process.exitCode=1; },120000);
try {
  const init = await rpc('initialize', {protocolVersion:'2024-11-05',capabilities:{},clientInfo:{name:'common-robot-builder',version:'1.0.0'}});
  transcript.push({initialize:init});
  server.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
  const schema = await rpc('tools/list', {});
  await writeFile('output/mcp-tools.json',JSON.stringify(schema,null,2)+'\n');
  const code = await readFile('robot.sculta','utf8');
  const evaluation = await tool('eval',{code,strict:true});
  await writeFile('output/validation.txt',evaluation+'\n');
  console.log(evaluation.split('\n')[0]);
  console.log('Detailed geometry results and assembly warnings: output/validation.txt');
  await tool('export',{paths:['output/robot.glb','output/robot.stl','output/robot.png','output/robot.svg'],scene:true,size:1200,view:'iso'});
  await tool('export',{path:'output/robot-views.png',scene:true,size:1400,view:'quad'});
  console.log('Exported full robot assembly through Sculta MCP.');
} finally {
  await writeFile('output/mcp-transcript.json',JSON.stringify(transcript,null,2)+'\n');
  clearTimeout(timeout);
  server.stdin.end();
}
