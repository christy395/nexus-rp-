import { DurableObject } from "cloudflare:workers";

const enc = new TextEncoder();
const dec = new TextDecoder();
const TTL = 604800;
const PBKDF2_ROUNDS = 100000;
const MAX_BODY = 24576;

const JOBS = [
  { key:"taxi", label:"City Taxi", description:"Take residents between marked city stops.", reward:28000, xp:35, minSeconds:45 },
  { key:"delivery", label:"Parcel Courier", description:"Deliver parcels around the city.", reward:22000, xp:28, minSeconds:35 },
  { key:"bus", label:"Bus Driver", description:"Operate a scheduled city route.", reward:42000, xp:52, minSeconds:60 },
  { key:"mechanic", label:"Roadside Mechanic", description:"Help residents with vehicle maintenance.", reward:35000, xp:44, minSeconds:50 },
  { key:"shop", label:"Shop Assistant", description:"Work a shift at a neighborhood store.", reward:19000, xp:24, minSeconds:35 },
  { key:"courier", label:"Cycle Courier", description:"Carry small orders across nearby districts.", reward:20000, xp:26, minSeconds:35 }
];

const FACTIONS = [
  ["city-hall","City Hall","government","Shape city services, public projects and community decisions.","A clear character background and a short interview.",2],
  ["metro-police","Metro Police Department","law-enforcement","Public-safety, traffic and incident roleplay across the city.","A clean roleplay record and department interview.",3],
  ["federal-bureau","Federal Investigation Bureau","law-enforcement","High-level civic casework, interviews and inter-agency roleplay.","Police or civic experience is helpful; an interview is required.",7],
  ["national-guard","National Guard","defense","Ceremonial, logistics, disaster-response and public-service roleplay.","A character history and unit interview.",4],
  ["fire-rescue","Fire & Rescue Service","emergency","Emergency response, rescue scenes and public education roleplay.","Teamwork and a short service interview.",2],
  ["medical-service","Emergency Medical Service","emergency","Medical response, patient transport and hospital roleplay.","A service interview and calm communication.",2],
  ["city-transit","City Transit Authority","public-service","Keep buses, routes and everyday city transport moving.","A character background and route-service interview.",1],
  ["nexus-news","Nexus News Network","media","Cover city events, interview residents and publish community stories.","A short sample story or an interview.",1],
  ["independent-crews","Independent Crews","underworld","Fictional underground character groups focused on social stories, rivalries and reputation roleplay.","A character backstory and crew interview; keep all play fictional and within server rules.",3]
];

const DDL = [
  `CREATE TABLE IF NOT EXISTS nexus_users(id TEXT PRIMARY KEY,username TEXT NOT NULL,username_key TEXT NOT NULL UNIQUE,password_hash TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS nexus_characters(id TEXT PRIMARY KEY,user_id TEXT NOT NULL UNIQUE REFERENCES nexus_users(id) ON DELETE CASCADE,name TEXT NOT NULL,name_key TEXT NOT NULL UNIQUE,cash INTEGER NOT NULL DEFAULT 5000 CHECK(cash>=0),bank INTEGER NOT NULL DEFAULT 15000 CHECK(bank>=0),level INTEGER NOT NULL DEFAULT 1 CHECK(level>=1),xp INTEGER NOT NULL DEFAULT 0 CHECK(xp>=0),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS nexus_job_runs(id TEXT PRIMARY KEY,character_id TEXT NOT NULL REFERENCES nexus_characters(id) ON DELETE CASCADE,job_key TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN('active','completed','cancelled')),started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,completed_at TEXT,payout INTEGER NOT NULL DEFAULT 0)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS nexus_one_active_job_per_character ON nexus_job_runs(character_id) WHERE status='active'`,
  `CREATE TABLE IF NOT EXISTS nexus_ledger(id INTEGER PRIMARY KEY AUTOINCREMENT,character_id TEXT NOT NULL REFERENCES nexus_characters(id) ON DELETE CASCADE,amount INTEGER NOT NULL,reason TEXT NOT NULL,job_run_id TEXT UNIQUE,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS nexus_reward_claims(job_run_id TEXT PRIMARY KEY REFERENCES nexus_job_runs(id) ON DELETE CASCADE,character_id TEXT NOT NULL REFERENCES nexus_characters(id) ON DELETE CASCADE,cash INTEGER NOT NULL,xp INTEGER NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TRIGGER IF NOT EXISTS nexus_reward_claim_apply AFTER INSERT ON nexus_reward_claims BEGIN UPDATE nexus_characters SET cash=cash+NEW.cash,xp=xp+NEW.xp,level=CAST((xp+NEW.xp)/500 AS INTEGER)+1 WHERE id=NEW.character_id; INSERT INTO nexus_ledger(character_id,amount,reason,job_run_id) VALUES(NEW.character_id,NEW.cash,'Civilian job payout',NEW.job_run_id); END`,
  `CREATE TABLE IF NOT EXISTS nexus_factions(slug TEXT PRIMARY KEY,name TEXT NOT NULL,category TEXT NOT NULL,description TEXT NOT NULL,requirements TEXT NOT NULL,min_level INTEGER NOT NULL DEFAULT 1 CHECK(min_level>=1),recruiting INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS nexus_faction_applications(id TEXT PRIMARY KEY,character_id TEXT NOT NULL REFERENCES nexus_characters(id) ON DELETE CASCADE,faction_slug TEXT NOT NULL REFERENCES nexus_factions(slug),note TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','approved','rejected')),submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,reviewed_at TEXT,reviewed_by TEXT REFERENCES nexus_users(id),UNIQUE(character_id,faction_slug))`,
  `CREATE INDEX IF NOT EXISTS nexus_faction_applications_pending ON nexus_faction_applications(status,submitted_at)`,
  `CREATE TABLE IF NOT EXISTS nexus_faction_memberships(character_id TEXT PRIMARY KEY REFERENCES nexus_characters(id) ON DELETE CASCADE,faction_slug TEXT NOT NULL REFERENCES nexus_factions(slug),rank_name TEXT NOT NULL DEFAULT 'Member',joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS nexus_families(id TEXT PRIMARY KEY,name TEXT NOT NULL,name_key TEXT NOT NULL UNIQUE,tag TEXT NOT NULL,description TEXT NOT NULL DEFAULT '',owner_character_id TEXT NOT NULL REFERENCES nexus_characters(id) ON DELETE CASCADE,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS nexus_family_members(character_id TEXT PRIMARY KEY REFERENCES nexus_characters(id) ON DELETE CASCADE,family_id TEXT NOT NULL REFERENCES nexus_families(id) ON DELETE CASCADE,role TEXT NOT NULL DEFAULT 'Member' CHECK(role IN('Owner','Member')),joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE INDEX IF NOT EXISTS nexus_family_members_family ON nexus_family_members(family_id,joined_at)`,
  `CREATE TABLE IF NOT EXISTS nexus_family_applications(id TEXT PRIMARY KEY,family_id TEXT NOT NULL REFERENCES nexus_families(id) ON DELETE CASCADE,character_id TEXT NOT NULL REFERENCES nexus_characters(id) ON DELETE CASCADE,note TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','approved','rejected')),submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,reviewed_at TEXT,UNIQUE(family_id,character_id))`,
  `CREATE INDEX IF NOT EXISTS nexus_family_applications_pending ON nexus_family_applications(family_id,status,submitted_at)`,
  `CREATE TABLE IF NOT EXISTS nexus_org_work_runs(id TEXT PRIMARY KEY,character_id TEXT NOT NULL REFERENCES nexus_characters(id) ON DELETE CASCADE,faction_slug TEXT NOT NULL REFERENCES nexus_factions(slug),status TEXT NOT NULL CHECK(status IN('active','completed','cancelled')),started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,completed_at TEXT,payout INTEGER NOT NULL DEFAULT 0,xp INTEGER NOT NULL DEFAULT 0)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS nexus_one_active_org_work ON nexus_org_work_runs(character_id) WHERE status='active'`,
  `CREATE TABLE IF NOT EXISTS nexus_org_reward_claims(run_id TEXT PRIMARY KEY REFERENCES nexus_org_work_runs(id) ON DELETE CASCADE,character_id TEXT NOT NULL REFERENCES nexus_characters(id) ON DELETE CASCADE,cash INTEGER NOT NULL,xp INTEGER NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TRIGGER IF NOT EXISTS nexus_org_reward_apply AFTER INSERT ON nexus_org_reward_claims BEGIN UPDATE nexus_characters SET cash=cash+NEW.cash,xp=xp+NEW.xp,level=CAST((xp+NEW.xp)/500 AS INTEGER)+1 WHERE id=NEW.character_id; INSERT INTO nexus_ledger(character_id,amount,reason) VALUES(NEW.character_id,NEW.cash,'Organization work payout'); END`,
  `CREATE TABLE IF NOT EXISTS nexus_admin_audit_log(id INTEGER PRIMARY KEY AUTOINCREMENT,admin_user_id TEXT NOT NULL REFERENCES nexus_users(id),character_id TEXT REFERENCES nexus_characters(id) ON DELETE SET NULL,action TEXT NOT NULL,amount INTEGER,details TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS nexus_system_secrets(key TEXT PRIMARY KEY,value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS nexus_auth_attempts(rate_key TEXT PRIMARY KEY,hits INTEGER NOT NULL,reset_at INTEGER NOT NULL)`
];

let schemaInit;
async function ensureSchema(env) {
  if (!schemaInit) schemaInit = (async () => {
    await env.DB.batch(DDL.map((sql) => env.DB.prepare(sql)));
    const columns = await env.DB.prepare("PRAGMA table_info(nexus_factions)").all();
    const hasMinLevel = (columns.results || []).some((column) => column.name === "min_level");
    if (!hasMinLevel) {
      let added = false;
      try {
        await env.DB.prepare("ALTER TABLE nexus_factions ADD COLUMN min_level INTEGER NOT NULL DEFAULT 1 CHECK(min_level>=1)").run();
        added = true;
      } catch (error) {
        const refreshed = await env.DB.prepare("PRAGMA table_info(nexus_factions)").all();
        if (!(refreshed.results || []).some((column) => column.name === "min_level")) throw error;
      }
      if (added) {
        await env.DB.batch(FACTIONS.map((f) => env.DB.prepare(
          "UPDATE nexus_factions SET min_level=? WHERE slug=?"
        ).bind(f[5], f[0])));
      }
    }
    await env.DB.batch(FACTIONS.map((f) => env.DB.prepare(
      "INSERT OR IGNORE INTO nexus_factions(slug,name,category,description,requirements,min_level) VALUES(?,?,?,?,?,?)"
    ).bind(...f)));
  })();
  try { await schemaInit; } catch (e) { schemaInit = null; throw e; }
}

function b64(bytes) {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (let i=0;i<u.length;i++) s += String.fromCharCode(u[i]);
  return btoa(s).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
}
function unb64(s) {
  s = String(s).replace(/-/g,"+").replace(/_/g,"/");
  const raw = atob(s + "=".repeat((4-s.length%4)%4));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
async function jwtSecret(env) {
  let r = await env.DB.prepare("SELECT value FROM nexus_system_secrets WHERE key='jwt_secret'").first();
  if (!r) {
    const bytes = new Uint8Array(32); crypto.getRandomValues(bytes);
    await env.DB.prepare("INSERT OR IGNORE INTO nexus_system_secrets(key,value) VALUES('jwt_secret',?)").bind(b64(bytes)).run();
    r = await env.DB.prepare("SELECT value FROM nexus_system_secrets WHERE key='jwt_secret'").first();
  }
  if (!r?.value) throw new Error("Token key unavailable");
  return r.value;
}
async function hmacKey(env, usage) {
  return crypto.subtle.importKey("raw",enc.encode(await jwtSecret(env)),{name:"HMAC",hash:"SHA-256"},false,usage);
}
async function signToken(userId, env) {
  const t = Math.floor(Date.now()/1000);
  const head = b64(enc.encode(JSON.stringify({alg:"HS256",typ:"JWT"})));
  const body = b64(enc.encode(JSON.stringify({sub:userId,iat:t,exp:t+TTL})));
  const input = head+"."+body;
  return input+"."+b64(await crypto.subtle.sign("HMAC",await hmacKey(env,["sign"]),enc.encode(input)));
}
async function verifyToken(token, env) {
  try {
    const p = String(token||"").split(".");
    if (p.length!==3) return null;
    const h = JSON.parse(dec.decode(unb64(p[0])));
    const body = JSON.parse(dec.decode(unb64(p[1])));
    if (h.alg!=="HS256"||h.typ!=="JWT"||!body.sub||!Number.isFinite(body.exp)||body.exp<=Date.now()/1000) return null;
    const ok = await crypto.subtle.verify("HMAC",await hmacKey(env,["verify"]),unb64(p[2]),enc.encode(p[0]+"."+p[1]));
    return ok ? {userId:String(body.sub)} : null;
  } catch { return null; }
}
// Cloudflare Workers currently caps PBKDF2 at 100,000 iterations. This is a beta
// compatibility setting, not a claim that this work factor meets every production baseline.
async function hashPassword(value) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const key = await crypto.subtle.importKey("raw", enc.encode(value), "PBKDF2", false, ["deriveBits"]);
  const hash = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ROUNDS }, key, 256
  );
  return "pbkdf2$" + PBKDF2_ROUNDS + "$" + b64(salt) + "$" + b64(hash);
}
async function checkPassword(value, saved) {
  try {
    const [method, rounds, salt, hash] = String(saved).split("$");
    const iterations = Number(rounds);
    if (method !== "pbkdf2" || !Number.isInteger(iterations) || iterations < 100000 || iterations > PBKDF2_ROUNDS) return false;
    const key = await crypto.subtle.importKey("raw", enc.encode(value), "PBKDF2", false, ["deriveBits"]);
    const result = new Uint8Array(await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: unb64(salt), iterations }, key, 256
    ));
    const expected = unb64(hash);
    if (result.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < result.length; i += 1) diff |= result[i] ^ expected[i];
    return diff === 0;
  } catch {
    return false;
  }
}

function validUser(v){return typeof v==="string"&&/^[a-zA-Z0-9_]{3,20}$/.test(v.trim());}
function validName(v){return typeof v==="string"&&/^[\p{L}][\p{L} '-]{1,23}$/u.test(v.trim());}
function mainAdmin(name,env){return String(env.MAIN_ADMIN_USERNAMES||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean).includes(String(name||"").trim().toLowerCase());}
function admin(name,env){return mainAdmin(name,env)||String(env.ADMIN_USERNAMES||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean).includes(String(name||"").trim().toLowerCase());}
function movementLimit(mode){return ({car:75,walk:8,bike:32,scooter:18})[mode]??0;}
function normalizePos(v){
  if(!v||typeof v!=="object")return null;
  const x=Number(v.x),z=Number(v.z),heading=Number(v.heading),speed=Number(v.speed);
  if(![x,z,heading,speed].every(Number.isFinite)||Math.abs(x)>5000||Math.abs(z)>5000||Math.abs(speed)>80||!["car","walk","bike","scooter"].includes(v.mode))return null;
  return {x,z,heading:((heading%(Math.PI*2))+Math.PI*2)%(Math.PI*2),speed:Math.max(-80,Math.min(80,speed)),mode:v.mode,running:Boolean(v.running)};
}
function respond(body,status=200){
  return new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
}
function fail(status,message){return respond({error:message},status);}
class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
async function bodyJson(req){
  const len=Number(req.headers.get("content-length")||0);
  if(len>MAX_BODY)throw new HttpError(413,"Request body is too large.");
  const raw=await req.text();
  if(raw.length>MAX_BODY)throw new HttpError(413,"Request body is too large.");
  try{return raw?JSON.parse(raw):{};}catch{throw new HttpError(400,"Invalid JSON request.");}
}
async function rateLimit(req,env,key){
  const ip=req.headers.get("cf-connecting-ip")||"unknown",now=Date.now(),until=now+600000;
  const record=async(rateKey)=>env.DB.prepare(
    "INSERT INTO nexus_auth_attempts(rate_key,hits,reset_at) VALUES(?,?,?) ON CONFLICT(rate_key) DO UPDATE SET hits=CASE WHEN reset_at<=? THEN 1 ELSE hits+1 END,reset_at=CASE WHEN reset_at<=? THEN ? ELSE reset_at END RETURNING hits"
  ).bind(rateKey,1,until,now,now,until).first();
  const [ipRow,userRow]=await Promise.all([
    record("ip:"+ip),
    record("user:"+ip+":"+String(key).slice(0,64))
  ]);
  return Number(ipRow?.hits||0)<=60&&Number(userRow?.hits||0)<=12;
}
async function profile(env,id){
  const r=await env.DB.prepare(
    "SELECT u.id user_id,u.username,c.id character_id,c.name character_name,c.cash,c.bank,c.level,c.xp FROM nexus_users u LEFT JOIN nexus_characters c ON c.user_id=u.id WHERE u.id=?"
  ).bind(id).first();
  if(!r)return null;
  return {user:{id:r.user_id,username:r.username,isAdmin:admin(r.username,env),isMainAdmin:mainAdmin(r.username,env)},character:r.character_id?{id:r.character_id,name:r.character_name,cash:Number(r.cash),bank:Number(r.bank),dollars:Number(r.cash),level:Number(r.level),xp:Number(r.xp)}:null};
}
async function userId(req,env){
  const m=/^Bearer\s+(.+)$/i.exec(req.headers.get("authorization")||"");
  if(!m)return null;
  return (await verifyToken(m[1],env))?.userId||null;
}
function jobPayload(row){
  const j=JOBS.find(x=>x.key===row?.job_key);
  return row&&j?{id:row.id,key:j.key,label:j.label,startedAt:row.started_at,elapsedSeconds:Math.max(0,Math.floor((Date.now()-new Date(row.started_at).getTime())/1000)),minSeconds:j.minSeconds}:null;
}

async function api(req,env,url){
  const path=url.pathname,method=req.method;
  if(path==="/api/health"&&method==="GET"){
    await env.DB.prepare("SELECT 1").first();
    const online=await env.CITY_ROOMS.getByName("city-main").getOnlineCount();
    return respond({ok:true,service:"nexus-rp-managed-api",onlinePlayers:online,configuredPlayerLimit:Math.max(1,Math.min(1000,Number(env.MAX_ONLINE_PLAYERS||200)))});
  }
  if(path==="/api/auth/register"&&method==="POST"){
    const b=await bodyJson(req),name=String(b.username||"").trim(),pass=String(b.password||"");
    if(!validUser(name))return fail(400,"Username must be 3–20 letters, numbers, or underscores.");
    if(pass.length<12||pass.length>72)return fail(400,"Password must be 12–72 characters.");
    if(!await rateLimit(req,env,name.toLowerCase()))return fail(429,"Too many attempts. Try again later.");
    const id=crypto.randomUUID(),hash=await hashPassword(pass);
    try{await env.DB.prepare("INSERT INTO nexus_users(id,username,username_key,password_hash) VALUES(?,?,?,?)").bind(id,name,name.toLowerCase(),hash).run();}
    catch(error){
      const reason=String(error?.message||error);
      if(/UNIQUE constraint failed:\s*nexus_users\.(username_key|username)\b/i.test(reason))return fail(409,"That username is already taken.");
      console.error("NEXUS RP account registration insert failed:",reason);
      throw error;
    }
    return respond({token:await signToken(id,env)},201);
  }
  if(path==="/api/auth/login"&&method==="POST"){
    const b=await bodyJson(req),name=String(b.username||"").trim().toLowerCase(),pass=String(b.password||"");
    if(!name||pass.length>72)return fail(400,"Enter your username and password.");
    if(!await rateLimit(req,env,name))return fail(429,"Too many attempts. Try again later.");
    const r=await env.DB.prepare("SELECT id,password_hash FROM nexus_users WHERE username_key=?").bind(name).first();
    if(!r||!await checkPassword(pass,r.password_hash))return fail(401,"Username or password is incorrect.");
    return respond({token:await signToken(r.id,env)});
  }
  const uid=await userId(req,env);
  if(path==="/api/me"&&method==="GET"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);return p?respond(p):fail(404,"Account not found.");
  }
  if(path==="/api/characters"&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const b=await bodyJson(req),name=String(b.name||"").trim().replace(/\s+/g," ");
    if(!validName(name))return fail(400,"Character name must be 2–24 letters and spaces.");
    const existingCharacter=await env.DB.prepare("SELECT id FROM nexus_characters WHERE user_id=?").bind(uid).first();
    if(existingCharacter)return fail(409,"This account already has a character.");
    const existingName=await env.DB.prepare("SELECT id FROM nexus_characters WHERE name_key=?").bind(name.toLowerCase()).first();
    if(existingName)return fail(409,"That character name is already taken. Please choose another.");
    try{await env.DB.prepare("INSERT INTO nexus_characters(id,user_id,name,name_key) VALUES(?,?,?,?)").bind(crypto.randomUUID(),uid,name,name.toLowerCase()).run();}
    catch(error){
      const reason=String(error?.message||error);
      if(/UNIQUE constraint failed:\s*nexus_characters\.name_key\b/i.test(reason))return fail(409,"That character name is already taken. Please choose another.");
      if(/UNIQUE constraint failed:\s*nexus_characters\.user_id\b/i.test(reason))return fail(409,"This account already has a character.");
      console.error("NEXUS RP character creation failed:",reason);
      throw error;
    }
    return respond(await profile(env,uid),201);
  }
  if(path==="/api/jobs"&&method==="GET"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const r=await env.DB.prepare("SELECT id,job_key,started_at FROM nexus_job_runs WHERE character_id=? AND status='active' LIMIT 1").bind(p.character.id).first();
    return respond({jobs:JOBS,activeJob:jobPayload(r)});
  }
  if(path==="/api/jobs/start"&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const b=await bodyJson(req),j=JOBS.find(x=>x.key===String(b.jobKey||""));
    if(!j)return fail(400,"Choose a valid civilian job.");
    const id=crypto.randomUUID();
    try{await env.DB.prepare("INSERT INTO nexus_job_runs(id,character_id,job_key,status) VALUES(?,?,?,'active')").bind(id,p.character.id,j.key).run();}
    catch{return fail(409,"Finish or cancel your current job first.");}
    const r=await env.DB.prepare("SELECT started_at FROM nexus_job_runs WHERE id=?").bind(id).first();
    return respond({activeJob:{id,key:j.key,label:j.label,startedAt:r.started_at,minSeconds:j.minSeconds}},201);
  }
  if(path==="/api/jobs/complete"&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const r=await env.DB.prepare("SELECT id,job_key,started_at FROM nexus_job_runs WHERE character_id=? AND status='active' LIMIT 1").bind(p.character.id).first();
    if(!r)return fail(409,"You do not have an active job.");
    const j=JOBS.find(x=>x.key===r.job_key),elapsed=(Date.now()-new Date(r.started_at).getTime())/1000;
    if(!j||elapsed<j.minSeconds)return fail(409,"This shift needs at least "+(j?.minSeconds||0)+" seconds before payout.");
    await env.DB.batch([
      env.DB.prepare("UPDATE nexus_job_runs SET status='completed',completed_at=CURRENT_TIMESTAMP,payout=? WHERE id=? AND character_id=? AND status='active'").bind(j.reward,r.id,p.character.id),
      env.DB.prepare("INSERT OR IGNORE INTO nexus_reward_claims(job_run_id,character_id,cash,xp) SELECT id,character_id,?,? FROM nexus_job_runs WHERE id=? AND character_id=? AND status='completed'").bind(j.reward,j.xp,r.id,p.character.id)
    ]);
    const done=await env.DB.prepare("SELECT status FROM nexus_job_runs WHERE id=?").bind(r.id).first();
    if(done?.status!=="completed")return fail(409,"The shift could not be completed. Please try again.");
    return respond({payout:j.reward,xp:j.xp,profile:await profile(env,uid)});
  }
  if(path==="/api/jobs/cancel"&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    await env.DB.prepare("UPDATE nexus_job_runs SET status='cancelled',completed_at=CURRENT_TIMESTAMP WHERE character_id=? AND status='active'").bind(p.character.id).run();
    return respond({ok:true});
  }
  if(path==="/api/factions"&&method==="GET"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const [catalog,membership]=await Promise.all([
      env.DB.prepare("SELECT f.slug,f.name,f.category,f.description,f.requirements,f.min_level,f.recruiting,a.status application_status FROM nexus_factions f LEFT JOIN nexus_faction_applications a ON a.faction_slug=f.slug AND a.character_id=? ORDER BY CASE f.category WHEN 'government' THEN 1 WHEN 'law-enforcement' THEN 2 WHEN 'defense' THEN 3 WHEN 'emergency' THEN 4 WHEN 'public-service' THEN 5 WHEN 'media' THEN 6 ELSE 7 END,f.name").bind(p.character.id).all(),
      env.DB.prepare("SELECT m.faction_slug slug,f.name,m.rank_name,m.joined_at FROM nexus_faction_memberships m JOIN nexus_factions f ON f.slug=m.faction_slug WHERE m.character_id=?").bind(p.character.id).first()
    ]);
    return respond({factions:catalog.results||[],membership:membership||null,level:p.character.level});
  }
  const apply=/^\/api\/factions\/([a-z0-9-]{2,40})\/apply$/.exec(path);
  if(apply&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const b=await bodyJson(req),note=String(b.note||"").trim().slice(0,280),slug=apply[1];
    if(note.length<8)return fail(400,"Add a short introduction before applying.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const member=await env.DB.prepare("SELECT faction_slug FROM nexus_faction_memberships WHERE character_id=?").bind(p.character.id).first();
    if(member)return fail(409,"Your character already belongs to an organization.");
    const faction=await env.DB.prepare("SELECT slug,min_level FROM nexus_factions WHERE slug=? AND recruiting=1").bind(slug).first();
    if(!faction)return fail(404,"That organization is not currently accepting applications.");
    if(p.character.level<Number(faction.min_level||1))return fail(403,"You need Level "+Number(faction.min_level||1)+" to apply. Your current level is "+p.character.level+".");
    const id=crypto.randomUUID();
    const result=await env.DB.prepare("INSERT INTO nexus_faction_applications(id,character_id,faction_slug,note) VALUES(?,?,?,?) ON CONFLICT(character_id,faction_slug) DO UPDATE SET status='pending',note=excluded.note,submitted_at=CURRENT_TIMESTAMP,reviewed_at=NULL,reviewed_by=NULL WHERE nexus_faction_applications.status='rejected'").bind(id,p.character.id,slug,note).run();
    if(!result.meta?.changes)return fail(409,"An application for this organization is already waiting or has already been approved.");
    return respond({ok:true,applicationId:id},201);
  }
  if(path==="/api/admin/faction-applications"&&method==="GET"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p||!admin(p.user.username,env))return fail(403,"Staff access is required for this action.");
    const r=await env.DB.prepare("SELECT a.id,a.note,a.submitted_at,c.name character_name,c.level character_level,f.min_level,u.username,f.name faction_name,f.slug faction_slug FROM nexus_faction_applications a JOIN nexus_characters c ON c.id=a.character_id JOIN nexus_users u ON u.id=c.user_id JOIN nexus_factions f ON f.slug=a.faction_slug WHERE a.status='pending' ORDER BY a.submitted_at ASC LIMIT 100").all();
    return respond({applications:r.results||[]});
  }
  const review=/^\/api\/admin\/faction-applications\/([0-9a-f-]{36})\/review$/i.exec(path);
  if(review&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p||!admin(p.user.username,env))return fail(403,"Staff access is required for this action.");
    const b=await bodyJson(req),decision=String(b.decision||""),id=review[1];
    if(!["approve","reject"].includes(decision))return fail(400,"Choose approve or reject.");
    const app=await env.DB.prepare("SELECT a.id,a.character_id,a.faction_slug,a.status,c.level character_level,f.min_level FROM nexus_faction_applications a JOIN nexus_characters c ON c.id=a.character_id JOIN nexus_factions f ON f.slug=a.faction_slug WHERE a.id=?").bind(id).first();
    if(!app)return fail(404,"Application not found.");
    if(app.status!=="pending")return fail(409,"This application has already been reviewed.");
    if(decision==="approve"){
      if(Number(app.character_level)<Number(app.min_level))return fail(409,"Approval blocked. This character must reach Level "+Number(app.min_level)+" first.");
      await env.DB.batch([
        env.DB.prepare("INSERT OR IGNORE INTO nexus_faction_memberships(character_id,faction_slug,rank_name) VALUES(?,?,'Member')").bind(app.character_id,app.faction_slug),
        env.DB.prepare("UPDATE nexus_faction_applications SET status='approved',reviewed_at=CURRENT_TIMESTAMP,reviewed_by=? WHERE id=? AND status='pending' AND EXISTS(SELECT 1 FROM nexus_faction_memberships WHERE character_id=? AND faction_slug=?)").bind(uid,id,app.character_id,app.faction_slug)
      ]);
      const result=await env.DB.prepare("SELECT status FROM nexus_faction_applications WHERE id=?").bind(id).first();
      if(result?.status!=="approved")return fail(409,"This character already belongs to another organization.");
    }else{
      await env.DB.prepare("UPDATE nexus_faction_applications SET status='rejected',reviewed_at=CURRENT_TIMESTAMP,reviewed_by=? WHERE id=? AND status='pending'").bind(uid,id).run();
    }
    return respond({ok:true,status:decision==="approve"?"approved":"rejected"});
  }
  if(path==="/api/families"&&method==="GET"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const [catalog,membership,myApplications]=await Promise.all([
      env.DB.prepare("SELECT f.id,f.name,f.tag,f.description,f.created_at,c.name owner_name,COUNT(m.character_id) member_count,(SELECT a.status FROM nexus_family_applications a WHERE a.family_id=f.id AND a.character_id=? LIMIT 1) my_application_status FROM nexus_families f JOIN nexus_characters c ON c.id=f.owner_character_id LEFT JOIN nexus_family_members m ON m.family_id=f.id GROUP BY f.id ORDER BY f.created_at DESC LIMIT 100").bind(p.character.id).all(),
      env.DB.prepare("SELECT f.id,f.name,f.tag,f.description,f.owner_character_id,m.role,m.joined_at FROM nexus_family_members m JOIN nexus_families f ON f.id=m.family_id WHERE m.character_id=?").bind(p.character.id).first(),
      env.DB.prepare("SELECT a.family_id,a.status,a.submitted_at,f.name family_name FROM nexus_family_applications a JOIN nexus_families f ON f.id=a.family_id WHERE a.character_id=? ORDER BY a.submitted_at DESC LIMIT 20").bind(p.character.id).all()
    ]);
    let members=[],applications=[];
    if(membership){
      const memberResult=await env.DB.prepare("SELECT m.character_id,c.name,m.role,m.joined_at FROM nexus_family_members m JOIN nexus_characters c ON c.id=m.character_id WHERE m.family_id=? ORDER BY CASE m.role WHEN 'Owner' THEN 0 ELSE 1 END,m.joined_at").bind(membership.id).all();
      members=memberResult.results||[];
      if(membership.role==="Owner"){
        const appResult=await env.DB.prepare("SELECT a.id,a.note,a.submitted_at,c.name character_name FROM nexus_family_applications a JOIN nexus_characters c ON c.id=a.character_id WHERE a.family_id=? AND a.status='pending' ORDER BY a.submitted_at ASC LIMIT 50").bind(membership.id).all();
        applications=appResult.results||[];
      }
    }
    return respond({families:catalog.results||[],membership:membership||null,members,applications,myApplications:myApplications.results||[],cash:p.character.cash});
  }
  if(path==="/api/families/create"&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const b=await bodyJson(req),name=String(b.name||"").trim().replace(/\s+/g," "),tag=String(b.tag||"").trim().toUpperCase(),description=String(b.description||"").trim().slice(0,180);
    if(!/^[\p{L}0-9][\p{L}0-9 '-]{2,23}$/u.test(name))return fail(400,"Family name must be 3–24 characters.");
    if(!/^[A-Z0-9]{2,5}$/.test(tag))return fail(400,"Family tag must be 2–5 letters or numbers.");
    const position=await env.CITY_ROOMS.getByName("city-main").getPlayerPosition(p.character.id);
    if(!position||position.mode!=="walk"||Math.abs(Number(position.speed)||0)>.6||Math.hypot(position.x-78.5,position.z-61.5)>11)return fail(403,"Visit the Family Registrar NPC at Government House and speak to them on foot to create a family.");
    const charged=await env.DB.prepare("UPDATE nexus_characters SET cash=cash-5000000 WHERE id=? AND cash>=5000000 AND NOT EXISTS(SELECT 1 FROM nexus_family_members WHERE character_id=?) RETURNING cash").bind(p.character.id,p.character.id).first();
    if(!charged)return fail(409,"Creating a family costs 5,000,000 Dollar. You need that amount in your wallet and must not already be in a family.");
    const familyId=crypto.randomUUID();
    try{
      await env.DB.batch([
        env.DB.prepare("INSERT INTO nexus_families(id,name,name_key,tag,description,owner_character_id) VALUES(?,?,?,?,?,?)").bind(familyId,name,name.toLowerCase(),tag,description,p.character.id),
        env.DB.prepare("INSERT INTO nexus_family_members(character_id,family_id,role) VALUES(?,?,'Owner')").bind(p.character.id,familyId),
        env.DB.prepare("INSERT INTO nexus_ledger(character_id,amount,reason) VALUES(?,?,'Family creation fee: '||?)").bind(p.character.id,-5000000,name)
      ]);
    }catch(error){
      await env.DB.prepare("UPDATE nexus_characters SET cash=cash+5000000 WHERE id=?").bind(p.character.id).run();
      const existing=await env.DB.prepare("SELECT id FROM nexus_families WHERE name_key=?").bind(name.toLowerCase()).first();
      if(existing)return fail(409,"That family name is already taken.");
      throw error;
    }
    return respond({ok:true,family:{id:familyId,name,tag,description,role:"Owner"},profile:await profile(env,uid)},201);
  }
  if(path==="/api/families/leave"&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const membership=await env.DB.prepare("SELECT family_id,role FROM nexus_family_members WHERE character_id=?").bind(p.character.id).first();
    if(!membership)return fail(409,"You are not in a family.");
    if(membership.role==="Owner"){
      const next=await env.DB.prepare("SELECT character_id FROM nexus_family_members WHERE family_id=? AND character_id<>? ORDER BY joined_at ASC LIMIT 1").bind(membership.family_id,p.character.id).first();
      if(next){
        await env.DB.batch([
          env.DB.prepare("UPDATE nexus_families SET owner_character_id=? WHERE id=?").bind(next.character_id,membership.family_id),
          env.DB.prepare("UPDATE nexus_family_members SET role='Member' WHERE character_id=?").bind(p.character.id),
          env.DB.prepare("UPDATE nexus_family_members SET role='Owner' WHERE character_id=?").bind(next.character_id),
          env.DB.prepare("DELETE FROM nexus_family_members WHERE character_id=?").bind(p.character.id)
        ]);
      }else{
        await env.DB.prepare("DELETE FROM nexus_families WHERE id=?").bind(membership.family_id).run();
      }
    }else{
      await env.DB.prepare("DELETE FROM nexus_family_members WHERE character_id=?").bind(p.character.id).run();
    }
    return respond({ok:true,profile:await profile(env,uid)});
  }
  const familyApply=new RegExp("^/api/families/([0-9a-f-]{36})/apply$","i").exec(path);
  if(familyApply&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const b=await bodyJson(req),note=String(b.note||"").trim().slice(0,180),familyId=familyApply[1];
    if(note.length<8)return fail(400,"Write a short introduction for the family owner.");
    const member=await env.DB.prepare("SELECT family_id FROM nexus_family_members WHERE character_id=?").bind(p.character.id).first();
    if(member)return fail(409,"Leave your current family before applying to another.");
    const family=await env.DB.prepare("SELECT id FROM nexus_families WHERE id=?").bind(familyId).first();
    if(!family)return fail(404,"Family not found.");
    const result=await env.DB.prepare("INSERT INTO nexus_family_applications(id,family_id,character_id,note) VALUES(?,?,?,?) ON CONFLICT(family_id,character_id) DO UPDATE SET status='pending',note=excluded.note,submitted_at=CURRENT_TIMESTAMP,reviewed_at=NULL WHERE nexus_family_applications.status='rejected'").bind(crypto.randomUUID(),familyId,p.character.id,note).run();
    if(!result.meta?.changes)return fail(409,"You already have a pending or approved request for this family.");
    return respond({ok:true},201);
  }
  const familyReview=new RegExp("^/api/families/([0-9a-f-]{36})/applications/([0-9a-f-]{36})/review$","i").exec(path);
  if(familyReview&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const b=await bodyJson(req),decision=String(b.decision||""),familyId=familyReview[1],applicationId=familyReview[2];
    if(!["approve","reject"].includes(decision))return fail(400,"Choose approve or reject.");
    const family=await env.DB.prepare("SELECT id,owner_character_id FROM nexus_families WHERE id=?").bind(familyId).first();
    if(!family)return fail(404,"Family not found.");
    if(family.owner_character_id!==p.character.id&&!mainAdmin(p.user.username,env))return fail(403,"Only the family owner can review applications.");
    const application=await env.DB.prepare("SELECT id,character_id,status FROM nexus_family_applications WHERE id=? AND family_id=?").bind(applicationId,familyId).first();
    if(!application||application.status!=="pending")return fail(409,"This application is no longer pending.");
    if(decision==="approve"){
      const existing=await env.DB.prepare("SELECT family_id FROM nexus_family_members WHERE character_id=?").bind(application.character_id).first();
      if(existing)return fail(409,"This player already belongs to a family.");
      await env.DB.batch([
        env.DB.prepare("INSERT INTO nexus_family_members(character_id,family_id,role) VALUES(?,?,'Member')").bind(application.character_id,familyId),
        env.DB.prepare("UPDATE nexus_family_applications SET status='approved',reviewed_at=CURRENT_TIMESTAMP WHERE id=? AND status='pending'").bind(applicationId)
      ]);
    }else{
      await env.DB.prepare("UPDATE nexus_family_applications SET status='rejected',reviewed_at=CURRENT_TIMESTAMP WHERE id=? AND status='pending'").bind(applicationId).run();
    }
    return respond({ok:true,status:decision==="approve"?"approved":"rejected"});
  }
  if(path==="/api/organization-work"&&method==="GET"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const member=await env.DB.prepare("SELECT f.slug,f.name,f.category,m.rank_name FROM nexus_faction_memberships m JOIN nexus_factions f ON f.slug=m.faction_slug WHERE m.character_id=?").bind(p.character.id).first();
    if(!member)return fail(409,"Join an organization before starting organization work.");
    const active=await env.DB.prepare("SELECT id,faction_slug,started_at FROM nexus_org_work_runs WHERE character_id=? AND status='active' LIMIT 1").bind(p.character.id).first();
    const elapsed=active?Math.max(0,Math.floor((Date.now()-new Date(active.started_at).getTime())/1000)):0;
    const reward=member.category==="law-enforcement"?90000:member.category==="defense"?85000:member.category==="government"?80000:member.category==="emergency"?75000:member.category==="public-service"?70000:member.category==="media"?60000:55000;
    return respond({organization:member,activeWork:active?{id:active.id,elapsedSeconds:elapsed,minSeconds:60}:null,reward,xp:75});
  }
  if(path==="/api/organization-work/start"&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const member=await env.DB.prepare("SELECT faction_slug FROM nexus_faction_memberships WHERE character_id=?").bind(p.character.id).first();
    if(!member)return fail(409,"Join an organization before starting organization work.");
    const id=crypto.randomUUID();
    try{await env.DB.prepare("INSERT INTO nexus_org_work_runs(id,character_id,faction_slug,status) VALUES(?,?,?,'active')").bind(id,p.character.id,member.faction_slug).run();}
    catch{return fail(409,"Finish or cancel your current organization shift first.");}
    const started=await env.DB.prepare("SELECT started_at FROM nexus_org_work_runs WHERE id=?").bind(id).first();
    return respond({activeWork:{id,startedAt:started.started_at,minSeconds:60}},201);
  }
  if(path==="/api/organization-work/complete"&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p?.character)return fail(409,"Create a character first.");
    const active=await env.DB.prepare("SELECT r.id,r.faction_slug,r.started_at,f.category FROM nexus_org_work_runs r JOIN nexus_factions f ON f.slug=r.faction_slug WHERE r.character_id=? AND r.status='active' LIMIT 1").bind(p.character.id).first();
    if(!active)return fail(409,"You do not have an active organization shift.");
    const elapsed=(Date.now()-new Date(active.started_at).getTime())/1000;
    if(elapsed<60)return fail(409,"This organization shift needs at least 60 seconds before payout.");
    const payout=active.category==="law-enforcement"?90000:active.category==="defense"?85000:active.category==="government"?80000:active.category==="emergency"?75000:active.category==="public-service"?70000:active.category==="media"?60000:55000;
    await env.DB.batch([
      env.DB.prepare("UPDATE nexus_org_work_runs SET status='completed',completed_at=CURRENT_TIMESTAMP,payout=?,xp=75 WHERE id=? AND status='active'").bind(payout,active.id),
      env.DB.prepare("INSERT OR IGNORE INTO nexus_org_reward_claims(run_id,character_id,cash,xp) SELECT id,character_id,payout,xp FROM nexus_org_work_runs WHERE id=? AND character_id=? AND status='completed'").bind(active.id,p.character.id)
    ]);
    const completed=await env.DB.prepare("SELECT status FROM nexus_org_work_runs WHERE id=?").bind(active.id).first();
    if(completed?.status!=="completed")return fail(409,"This organization shift could not be completed.");
    return respond({payout,xp:75,profile:await profile(env,uid)});
  }
  if(path==="/api/admin/accounts"&&method==="GET"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p||!mainAdmin(p.user.username,env))return fail(403,"Main Admin access is required.");
    const r=await env.DB.prepare("SELECT c.id character_id,c.name character_name,c.cash,c.bank,c.level,c.xp,u.username,u.id user_id FROM nexus_characters c JOIN nexus_users u ON u.id=c.user_id ORDER BY c.created_at DESC LIMIT 300").all();
    return respond({accounts:r.results||[]});
  }
  const adminMoney=new RegExp("^/api/admin/accounts/([0-9a-f-]{36})/money$","i").exec(path);
  if(adminMoney&&method==="POST"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p||!mainAdmin(p.user.username,env))return fail(403,"Main Admin access is required.");
    const b=await bodyJson(req),amount=Number(b.amount),wallet=String(b.wallet||"cash"),reason=String(b.reason||"Main Admin adjustment").trim().slice(0,120),characterId=adminMoney[1];
    if(!Number.isSafeInteger(amount)||amount===0||Math.abs(amount)>1000000000||!["cash","bank"].includes(wallet))return fail(400,"Enter a valid Dollar adjustment.");
    const sql=wallet==="bank"?"UPDATE nexus_characters SET bank=bank+? WHERE id=? AND bank+?>=0 RETURNING bank balance":"UPDATE nexus_characters SET cash=cash+? WHERE id=? AND cash+?>=0 RETURNING cash balance";
    const changed=await env.DB.prepare(sql).bind(amount,characterId,amount).first();
    if(!changed)return fail(409,"Account not found, or the adjustment would make its balance negative.");
    await env.DB.prepare("INSERT INTO nexus_admin_audit_log(admin_user_id,character_id,action,amount,details) VALUES(?,?,?,?,?)").bind(uid,characterId,"money:"+wallet,amount,reason).run();
    return respond({ok:true,wallet,balance:Number(changed.balance),amount,character:await env.DB.prepare("SELECT name FROM nexus_characters WHERE id=?").bind(characterId).first()});
  }
  if(path==="/api/admin/families"&&method==="GET"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p||!mainAdmin(p.user.username,env))return fail(403,"Main Admin access is required.");
    const r=await env.DB.prepare("SELECT f.id,f.name,f.tag,f.description,f.created_at,c.name owner_name,COUNT(m.character_id) member_count FROM nexus_families f JOIN nexus_characters c ON c.id=f.owner_character_id LEFT JOIN nexus_family_members m ON m.family_id=f.id GROUP BY f.id ORDER BY f.created_at DESC").all();
    return respond({families:r.results||[]});
  }
  const adminFamily=new RegExp("^/api/admin/families/([0-9a-f-]{36})$","i").exec(path);
  if(adminFamily&&method==="DELETE"){
    if(!uid)return fail(401,"Please sign in again.");
    const p=await profile(env,uid);if(!p||!mainAdmin(p.user.username,env))return fail(403,"Main Admin access is required.");
    const id=adminFamily[1],family=await env.DB.prepare("SELECT name FROM nexus_families WHERE id=?").bind(id).first();
    if(!family)return fail(404,"Family not found.");
    await env.DB.batch([
      env.DB.prepare("INSERT INTO nexus_admin_audit_log(admin_user_id,action,details) VALUES(?,'family:delete',?)").bind(uid,family.name),
      env.DB.prepare("DELETE FROM nexus_families WHERE id=?").bind(id)
    ]);
    return respond({ok:true});
  }
  if(path==="/api/leaderboard"&&method==="GET"){
    const r=await env.DB.prepare("SELECT name,level,xp FROM nexus_characters ORDER BY level DESC,xp DESC LIMIT 20").all();
    return respond({players:r.results||[]});
  }
  return fail(404,"Not found.");
}

function cors(response){
  const h=new Headers(response.headers);
  h.set("access-control-allow-origin","*");
  h.set("access-control-allow-methods","GET,POST,DELETE,OPTIONS");
  h.set("access-control-allow-headers","Authorization,Content-Type");
  h.set("access-control-max-age","86400");
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers:h});
}

export default {
  async fetch(request,env){
    if(request.method==="OPTIONS")return cors(new Response(null,{status:204}));
    try{
      await ensureSchema(env);
      const url=new URL(request.url);
      if(url.pathname==="/realtime"){
        if(request.method!=="GET"||request.headers.get("upgrade")?.toLowerCase()!=="websocket")return cors(fail(426,"WebSocket upgrade required."));
        return await env.CITY_ROOMS.getByName("city-main").fetch(request);
      }
      return cors(await api(request,env,url));
    }catch(e){
      if(e instanceof HttpError)return cors(fail(e.status,e.message));
      console.error("NEXUS RP managed API error:",String(e));
      return cors(fail(500,"The NEXUS RP service could not complete that request."));
    }
  }
};

export class CityRoom extends DurableObject {
  async fetch(request){
    if(request.headers.get("upgrade")?.toLowerCase()!=="websocket")return new Response("WebSocket upgrade required.",{status:426});
    const pair=new WebSocketPair();
    const [client,server]=Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({authenticated:false});
    return new Response(null,{status:101,webSocket:client});
  }
  async getOnlineCount(){
    return this.ctx.getWebSockets().filter(s=>Boolean(s.deserializeAttachment()?.authenticated)).length;
  }
  async getPlayerPosition(characterId){
    const socket=this.ctx.getWebSockets().find(s=>{
      const state=s.deserializeAttachment();
      return state?.authenticated&&state?.user?.characterId===characterId&&s.readyState===WebSocket.OPEN;
    });
    if(!socket)return null;
    const state=socket.deserializeAttachment();
    if(!state?.lastPositionAt||Date.now()-state.lastPositionAt>5000)return null;
    return state.player||null;
  }
  async webSocketMessage(socket,raw){
    const text=typeof raw==="string"?raw:dec.decode(raw);
    if(text.length>12000){socket.close(1009,"Message too large");return;}
    let m;try{m=JSON.parse(text);}catch{return;}
    let a=socket.deserializeAttachment()||{authenticated:false};
    if(!a.authenticated){
      if(m.type!=="auth"||typeof m.token!=="string"){socket.close(4401,"Authentication required");return;}
      const decoded=await verifyToken(m.token,this.env);
      const p=decoded?await profile(this.env,decoded.userId):null;
      if(!p?.character){socket.close(4401,"Invalid account or character");return;}
      const sockets=this.ctx.getWebSockets();
      const previous=sockets.find(s=>s!==socket&&s.deserializeAttachment()?.user?.characterId===p.character.id);
      const active=sockets.filter(s=>s.deserializeAttachment()?.authenticated).length;
      if(!previous&&active>=Math.max(1,Math.min(1000,Number(this.env.MAX_ONLINE_PLAYERS||200)))){
        socket.send(JSON.stringify({type:"error",message:"The city is full right now. Please try again later."}));
        socket.close(4003,"City is full");return;
      }
      if(previous)previous.close(4001,"Signed in elsewhere");
      a={authenticated:true,user:{id:p.user.id,characterId:p.character.id,name:p.character.name},player:{id:p.character.id,name:p.character.name,x:0,z:0,heading:0,speed:0,mode:"car",running:false},lastPositionAt:0,lastChatAt:0};
      socket.serializeAttachment(a);
      socket.send(JSON.stringify({type:"welcome",character:p.character}));
      await this.broadcastSnapshot();
      await this.ensureAlarm();
      return;
    }
    if(m.type==="position"){
      const now=Date.now();
      if(a.lastPositionAt&&now-a.lastPositionAt<70)return;
      const next=normalizePos(m.state);
      if(!next||Math.abs(next.speed)>movementLimit(next.mode))return;
      if(a.lastPositionAt){
        const elapsed=Math.min(10,Math.max(.05,(now-a.lastPositionAt)/1000));
        const max=movementLimit(next.mode)*elapsed+1.5;
        if(Math.hypot(next.x-a.player.x,next.z-a.player.z)>max)return;
      }
      a.player={...a.player,...next};a.lastPositionAt=now;socket.serializeAttachment(a);return;
    }
    if(m.type==="chat"){
      const now=Date.now();if(a.lastChatAt&&now-a.lastChatAt<1100)return;
      const message=String(m.text||"").replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,160);
      if(!message)return;
      a.lastChatAt=now;socket.serializeAttachment(a);
      const packet=JSON.stringify({type:"chat",from:a.user.name,text:message,at:now});
      for(const s of this.ctx.getWebSockets())if(s.deserializeAttachment()?.authenticated&&s.readyState===WebSocket.OPEN){try{s.send(packet);}catch{}}
    }
  }
  async ensureAlarm(){if(await this.ctx.storage.getAlarm()===null)await this.ctx.storage.setAlarm(Date.now()+250);}
  async broadcastSnapshot(){
    const entries=this.ctx.getWebSockets().map(socket=>({socket,state:socket.deserializeAttachment()})).filter(x=>x.state?.authenticated&&x.socket.readyState===WebSocket.OPEN);
    const players=entries.map(x=>x.state.player);
    for(const x of entries){
      const p=x.state.player;
      const nearby=players.filter(y=>y.id!==p.id&&Math.hypot(y.x-p.x,y.z-p.z)<=600);
      try{x.socket.send(JSON.stringify({type:"snapshot",online:players.length,players:nearby}));}catch{}
    }
  }
  async alarm(){
    await this.broadcastSnapshot();
    if(await this.getOnlineCount())await this.ctx.storage.setAlarm(Date.now()+250);
    else await this.ctx.storage.deleteAlarm();
  }
  async webSocketClose(){
    await this.broadcastSnapshot();
    if(!await this.getOnlineCount())await this.ctx.storage.deleteAlarm();
  }
  async webSocketError(){await this.broadcastSnapshot();}
}