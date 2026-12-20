js
const express = require('express');
const app = express();
app.use(express.json());
app.use(express.static(__dirname));

let posts = [
  { id: 1, name: 'Maria', text: 'أهلا بالجميع في H&B Social 👋', likes: 22, comments: [] },
  { id: 2, name: 'H&B', text: 'أول منشور لينا 🔥', likes: 15, comments: [] }
];
let messages = [];
let banned = [];

const ADMIN_PASS = process.env.ADMIN_PASS || "HB2026";
function checkAdmin(req,res,next){
  if(req.headers['x-admin-pass'] === ADMIN_PASS) next();
  else res.status(403).json({error:"ممنوع"});
}

app.get('/api/posts', (req, res) => res.json(posts));

app.post('/api/posts', (req, res) => {
  if(banned.includes(req.body.name)) return res.status(403).json({error:"محظور"});
  const post = { id: Date.now(), name: req.body.name, text: req.body.text, likes: 0, comments: [] };
  posts.unshift(post);
  res.json(post);
});

app.post('/api/posts/:id/like', (req, res) => {
  const post = posts.find(p => p.id == req.params.id);
  if (post) post.likes++;
  res.json(post);
});

app.post('/api/posts/:id/comment', (req, res) => {
  const post = posts.find(p => p.id == req.params.id);
  if (post) post.comments.push(req.body.text);
  res.json(post);
});

app.get('/api/messages', (req, res) => res.json(messages));
app.post('/api/messages', (req, res) => {
  if(banned.includes(req.body.from)) return res.status(403).json({error:"محظور"});
  const msg={id:Date.now(),from:req.body.from,to:req.body.to,text:req.body.text,seen:false};
  messages.push(msg);
  res.json(msg);
});

app.post("/api/seen",(req,res)=>{
  messages.forEach(m=>{if(m.from===req.body.to&&m.to===req.body.from)m.seen=true});
  res.json({ok:true})
});

app.get('/api/users',(req,res)=>{
  let n=[...new Set([...messages.flatMap(m=>[m.from,m.to]),...posts.map(p=>p.name)])].filter(x=>x);
  res.json(n.map(name=>({name, banned: banned.includes(name)})))
});

app.get('/api/admin/stats', checkAdmin, (req,res)=>{
  res.json({ totalUsers: new Set([...messages.flatMap(m=>[m.from,m.to]), ...posts.map(p=>p.name)]).size, totalPosts: posts.length, totalMessages: messages.length, banned: banned.length })
});

app.get('/api/admin/posts', checkAdmin, (req,res)=> res.json(posts));
app.get('/api/admin/users', checkAdmin, (req,res)=>{
  let n=[...new Set([...messages.flatMap(m=>[m.from,m.to]),...posts.map(p=>p.name)])].filter(x=>x);
  res.json(n.map(name=>({name, banned: banned.includes(name)})))
});

app.post('/api/admin/ban', checkAdmin, (req,res)=>{
  if(!banned.includes(req.body.name)) banned.push(req.body.name);
  res.json({ok:true, banned});
});

app.post('/api/admin/unban', checkAdmin, (req,res)=>{
  banned = banned.filter(x=>x!==req.body.name);
  res.json({ok:true, banned});
});

app.delete('/api/admin/posts/:id', checkAdmin, (req,res)=>{
  posts = posts.filter(p=>p.id != req.params.id);
  res.json({ok:true});
});

app.listen(process.env.PORT||3000, () => console.log('H&B Social خدام 🔥'));
