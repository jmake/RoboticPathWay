const test=require('node:test'), fs=require('fs'), path=require('path'), suite=require('./tests.js');
const read=async f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('course unit tests',async t=>{for(const c of await suite(read))await t.test(c.name,c.run);});
