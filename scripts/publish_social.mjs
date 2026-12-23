#!/usr/bin/env node
/**
 * Publicador oficial de Prestigia para Facebook (Prestigia Suite) e Instagram (@prestigiasuite)
 * Lee credenciales desde .env.local (META_PAGE_ID, META_PAGE_ACCESS_TOKEN, META_IG_ACCOUNT_ID).
 *
 * Uso:
 *   node scripts/publish_social.mjs --fb --text "Hola mundo" --image "C:/ruta/imagen.png"
 *   node scripts/publish_social.mjs --fb --text "Mira esto" --video "C:/ruta/video.mp4"
 *   node scripts/publish_social.mjs --ig --text "Caption" --image-url "https://prestigia.tssapps.com/..."
 *   node scripts/publish_social.mjs --ig --text "Reel caption" --video-url "https://prestigia.tssapps.com/videos/..."
 */

import fs from 'fs';
import path from 'path';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) throw new Error('No se encontró .env.local');
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  const env = {};
  for (const line of lines) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return env;
}

function parseArgs(argv) {
  const args = { fb: false, ig: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--fb') args.fb = true;
    else if (a === '--ig') args.ig = true;
    else if (a === '--text') args.text = argv[++i];
    else if (a === '--text-file') args.text = fs.readFileSync(argv[++i], 'utf8').trim();
    else if (a === '--image') args.image = argv[++i];
    else if (a === '--video') args.video = argv[++i];
    else if (a === '--image-url') args.imageUrl = argv[++i];
    else if (a === '--video-url') args.videoUrl = argv[++i];
  }
  return args;
}

async function publishFacebook(env, args) {
  const pageId = env.META_PAGE_ID;
  const token = env.META_PAGE_ACCESS_TOKEN;
  if (!pageId || !token) throw new Error('Falta META_PAGE_ID o META_PAGE_ACCESS_TOKEN en .env.local');

  if (args.video) {
    const form = new FormData();
    const buf = fs.readFileSync(args.video);
    form.append('source', new Blob([buf]), path.basename(args.video));
    if (args.text) form.append('description', args.text);
    form.append('access_token', token);
    const res = await fetch(`https://graph-video.facebook.com/v21.0/${pageId}/videos`, { method: 'POST', body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(`FB Video Error: ${JSON.stringify(data)}`);
    return { platform: 'facebook_video', id: data.id };
  }

  if (args.image) {
    const form = new FormData();
    const buf = fs.readFileSync(args.image);
    form.append('source', new Blob([buf]), path.basename(args.image));
    if (args.text) form.append('caption', args.text);
    form.append('access_token', token);
    const res = await fetch(`https://graph.facebook.com/v21.0/${pageId}/photos`, { method: 'POST', body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(`FB Photo Error: ${JSON.stringify(data)}`);
    return { platform: 'facebook_photo', id: data.post_id || data.id };
  }

  const res = await fetch(`https://graph.facebook.com/v21.0/${pageId}/feed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: args.text || '', access_token: token }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`FB Feed Error: ${JSON.stringify(data)}`);
  return { platform: 'facebook_feed', id: data.id };
}

async function publishInstagram(env, args) {
  const igId = env.META_IG_ACCOUNT_ID;
  const token = env.META_PAGE_ACCESS_TOKEN;
  if (!igId || !token) throw new Error('Falta META_IG_ACCOUNT_ID o META_PAGE_ACCESS_TOKEN en .env.local');
  if (!args.imageUrl && !args.videoUrl) {
    throw new Error('Instagram Graph API requiere --image-url o --video-url pública (HTTPS)');
  }

  const createParams = new URLSearchParams({ access_token: token });
  if (args.text) createParams.set('caption', args.text);
  if (args.videoUrl) {
    createParams.set('media_type', 'REELS');
    createParams.set('video_url', args.videoUrl);
  } else {
    createParams.set('image_url', args.imageUrl);
  }

  const cRes = await fetch(`https://graph.facebook.com/v21.0/${igId}/media?${createParams}`, { method: 'POST' });
  const cData = await cRes.json();
  if (!cRes.ok || !cData.id) throw new Error(`IG Container Error: ${JSON.stringify(cData)}`);

  // Esperar procesamiento de media (sobre todo Reels)
  for (let i = 0; i < 24; i++) {
    const sRes = await fetch(`https://graph.facebook.com/v21.0/${cData.id}?fields=status_code&access_token=${token}`);
    const sData = await sRes.json();
    if (sData.status_code === 'FINISHED') break;
    if (sData.status_code === 'ERROR') throw new Error(`IG Processing Error: ${JSON.stringify(sData)}`);
    await new Promise((r) => setTimeout(r, 2500));
  }

  const pParams = new URLSearchParams({ creation_id: cData.id, access_token: token });
  const pRes = await fetch(`https://graph.facebook.com/v21.0/${igId}/media_publish?${pParams}`, { method: 'POST' });
  const pData = await pRes.json();
  if (!pRes.ok) throw new Error(`IG Publish Error: ${JSON.stringify(pData)}`);
  return { platform: 'instagram', id: pData.id };
}

async function main() {
  const env = loadEnvLocal();
  const args = parseArgs(process.argv.slice(2));
  if (!args.fb && !args.ig) {
    console.error('Indica al menos --fb o --ig');
    process.exit(1);
  }
  const results = [];
  if (args.fb) results.push(await publishFacebook(env, args));
  if (args.ig) results.push(await publishInstagram(env, args));
  console.log(JSON.stringify({ ok: true, results }, null, 2));
}

main().catch((err) => {
  console.error(JSON.stringify({ ok: false, error: err.message }));
  process.exit(1);
});
