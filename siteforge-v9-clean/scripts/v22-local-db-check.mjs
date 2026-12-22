import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
const db=new PGlite();
try{
 await db.exec(`
 create role anon nologin;
 create role authenticated nologin;
 create role service_role nologin bypassrls;
 create schema auth;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to anon,authenticated,service_role;
 grant execute on function auth.uid() to anon,authenticated,service_role;
 grant usage on schema public to anon,authenticated,service_role;
 alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
 insert into auth.users values ('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
 `);
 const run=async(f)=>{const content=fs.readFileSync(path.join(root,f),'utf8').replace(/^create extension if not exists pgcrypto;\s*/m,'');try{const result=await db.exec(content);console.log('PASS',f,result.at(-1)?.rows||[]);}catch(e){console.error('FAIL',f,e.message,e.detail||'',e.where||'');throw e;}};
 // V17 is the applied replacement of the V16 draft; do not apply V16 after V17.
 const pending='supabase/pending/v22_security_hardening.sql';
 const hardening=fs.existsSync(path.join(root,pending))?pending:fs.readdirSync(path.join(root,'supabase/migrations')).filter(f=>f.endsWith('_siteforge_v22_security_hardening.sql')).map(f=>'supabase/migrations/'+f).at(-1);
 if(!hardening)throw new Error('V22 migration not found');
 for(const f of ['supabase/schema.sql','supabase/migrations/20261218_generation_usage.sql','supabase/migrations/20261218_v7_credits_publishing.sql','supabase/migrations/20261221081929_siteforge_v17_public_privacy_and_reviewed_publishing.sql','supabase/migrations/20261221223217_siteforge_v20_v21_trust_and_domains.sql',hardening,'scripts/v20-db-check.sql','scripts/v21-db-check.sql','scripts/v22-db-check.sql'])await run(f);
 if(process.argv.includes('--v40'))for(const f of ['supabase/pending/v40_design_reviews.sql','scripts/v40-db-check.sql'])await run(f);
 console.log('ALL DATABASE CHECKS PASSED');
}catch(e){console.error("Local database acceptance failed:",e.message);process.exitCode=1;}finally{await db.close();}
