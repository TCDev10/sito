import { createPrivateKey, sign } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { walletClassPayload, walletObjectPayload } from '../src/config/card.config';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API_URL = 'https://walletobjects.googleapis.com/walletobjects/v1/genericClass';
const OBJECT_API_URL = 'https://walletobjects.googleapis.com/walletobjects/v1/genericObject';
const SCOPE = 'https://www.googleapis.com/auth/wallet_object.issuer';

function loadDotEnv(contents: string) {
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || match[1] in process.env) continue;
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, '');
    }
    process.env[match[1]] = match[1] === 'GOOGLE_WALLET_PRIVATE_KEY' ? value.replace(/\\n/g, '\n') : value;
  }
}

function b64url(value: string) {
  return Buffer.from(value).toString('base64url');
}

type ServiceAccount = { client_email: string; private_key: string };

function serviceAccountFromEnv(env: NodeJS.ProcessEnv): ServiceAccount {
  const json = env.GOOGLE_WALLET_SERVICE_ACCOUNT_JSON;
  if (json) {
    const parsed = JSON.parse(json) as Partial<ServiceAccount>;
    if (parsed.client_email && parsed.private_key) {
      return { client_email: parsed.client_email, private_key: parsed.private_key };
    }
    throw new Error('GOOGLE_WALLET_SERVICE_ACCOUNT_JSON deve contenere client_email e private_key.');
  }
  const { GOOGLE_WALLET_CLIENT_EMAIL: client_email, GOOGLE_WALLET_PRIVATE_KEY: private_key } = env;
  if (!client_email || !private_key) {
    throw new Error('Imposta GOOGLE_WALLET_SERVICE_ACCOUNT_JSON oppure GOOGLE_WALLET_CLIENT_EMAIL e GOOGLE_WALLET_PRIVATE_KEY.');
  }
  return { client_email, private_key };
}

function signedJwt(claims: Record<string, unknown>, privateKey: string) {
  const input = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(JSON.stringify(claims))}`;
  const signature = sign('RSA-SHA256', Buffer.from(input), createPrivateKey(privateKey.replace(/\\n/g, '\n')));
  return `${input}.${signature.toString('base64url')}`;
}

async function accessToken(account: ServiceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const assertion = signedJwt({ iss: account.client_email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 }, account.private_key);
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  const body = await response.json().catch(() => ({})) as { access_token?: unknown };
  if (!response.ok || typeof body.access_token !== 'string') {
    throw new Error(`OAuth Google ha rifiutato l'autenticazione (HTTP ${response.status}). Verifica Service Account, chiave e permessi dell'issuer.`);
  }
  return body.access_token;
}

export async function syncWalletClass(env: NodeJS.ProcessEnv = process.env) {
  const issuerId = env.GOOGLE_WALLET_ISSUER_ID?.trim();
  if (!issuerId) throw new Error('GOOGLE_WALLET_ISSUER_ID non è configurato.');
  const account = serviceAccountFromEnv(env);
  const token = await accessToken(account);
  const resources = [
    { label: 'GenericClass', endpoint: API_URL, payload: walletClassPayload(issuerId) },
    { label: 'GenericObject', endpoint: OBJECT_API_URL, payload: walletObjectPayload(issuerId) },
  ];
  for (const resource of resources) {
    const resourceUrl = `${resource.endpoint}/${encodeURIComponent(resource.payload.id)}`;
    const existing = await fetch(resourceUrl, { headers: { authorization: `Bearer ${token}` } });
    let response: Response;
    let action: 'aggiornata' | 'creata';
    if (existing.ok) {
      response = await fetch(resourceUrl, {
        method: 'PUT',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify(resource.payload),
      });
      action = 'aggiornata';
    } else if (existing.status === 404) {
      response = await fetch(resource.endpoint, {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify(resource.payload),
      });
      action = 'creata';
    } else {
      throw new Error(`Google Wallet API non ha restituito la ${resource.label} (HTTP ${existing.status}). Verifica issuer e autorizzazioni.`);
    }
    if (!response.ok) {
      throw new Error(`Google Wallet API non ha ${action} la ${resource.label} (HTTP ${response.status}). Verifica che la classe sia approvata e che il payload sia accettato.`);
    }
    console.log(`${resource.label} ${resource.payload.id} ${action} correttamente.`);
  }
  return walletObjectPayload(issuerId).id;
}

try {
  const envFile = await readFile(resolve(process.cwd(), '.env'), 'utf8').catch(() => '');
  loadDotEnv(envFile);
  await syncWalletClass();
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Sincronizzazione Google Wallet non riuscita.');
  process.exitCode = 1;
}
