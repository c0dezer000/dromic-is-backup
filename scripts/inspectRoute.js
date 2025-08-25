const fs = require('fs');
const p = 'app/api/incidents/route.ts';
const s = fs.readFileSync(p, 'utf8');
const lines = s.split(/\r?\n/);
const target = 600; // approximate
const start = Math.max(0, target-10);
const end = Math.min(lines.length, target+20);
for (let i = start; i < end; i++) {
  const line = lines[i];
  process.stdout.write(String(i+1).padStart(4)+': ' + line + '\n');
  let chars = '';
  for (let j = 0; j < line.length; j++) {
    const code = line.charCodeAt(j);
    chars += '['+j+':0x'+code.toString(16).padStart(2,'0')+']';
  }
  if (line.length===0) chars += '[empty]';
  process.stdout.write('     chars: '+chars+'\n');
}
console.log('---done---');
