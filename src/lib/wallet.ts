export type WalletServiceAccount = { client_email: string; private_key: string };

export type WalletEnv = {
  GOOGLE_WALLET_ISSUER_ID?: string;
  GOOGLE_WALLET_SERVICE_ACCOUNT_JSON?: string;
  GOOGLE_WALLET_CLIENT_EMAIL?: string;
  GOOGLE_WALLET_PRIVATE_KEY?: string;
};

export function readWalletConfig(env: WalletEnv) {
  const issuerId = env.GOOGLE_WALLET_ISSUER_ID?.trim();
  let serviceAccount: WalletServiceAccount | undefined;

  if (env.GOOGLE_WALLET_SERVICE_ACCOUNT_JSON?.trim()) {
    try {
      const parsed: unknown = JSON.parse(env.GOOGLE_WALLET_SERVICE_ACCOUNT_JSON);
      if (parsed && typeof parsed === 'object') {
        const record = parsed as Record<string, unknown>;
        if (typeof record.client_email === 'string' && typeof record.private_key === 'string') {
          serviceAccount = { client_email: record.client_email, private_key: record.private_key };
        }
      }
    } catch {
      // Report the JSON variable as invalid below, without returning its contents.
    }
  }

  if (!serviceAccount && env.GOOGLE_WALLET_CLIENT_EMAIL && env.GOOGLE_WALLET_PRIVATE_KEY) {
    serviceAccount = {
      client_email: env.GOOGLE_WALLET_CLIENT_EMAIL,
      private_key: env.GOOGLE_WALLET_PRIVATE_KEY,
    };
  }

  const missing: string[] = [];
  if (!issuerId) missing.push('GOOGLE_WALLET_ISSUER_ID');
  if (!serviceAccount) {
    if (env.GOOGLE_WALLET_SERVICE_ACCOUNT_JSON && !env.GOOGLE_WALLET_CLIENT_EMAIL) {
      missing.push('GOOGLE_WALLET_SERVICE_ACCOUNT_JSON (JSON non valido o incompleto)');
    } else if (!env.GOOGLE_WALLET_CLIENT_EMAIL || !env.GOOGLE_WALLET_PRIVATE_KEY) {
      missing.push('GOOGLE_WALLET_SERVICE_ACCOUNT_JSON oppure GOOGLE_WALLET_CLIENT_EMAIL + GOOGLE_WALLET_PRIVATE_KEY');
    }
  }
  return { issuerId, serviceAccount, missing };
}

const encoder = new TextEncoder();
const base64Url = (bytes: Uint8Array) => {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
};

function encodeJson(value: unknown) {
  return base64Url(encoder.encode(JSON.stringify(value)));
}

function decodePem(pem: string) {
  const body = pem.replace(/\\n/g, '\n').replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, '');
  const binary = atob(body);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export async function signRs256Jwt(payload: Record<string, unknown>, privateKey: string) {
  const header = encodeJson({ alg: 'RS256', typ: 'JWT' });
  const body = encodeJson(payload);
  const unsigned = `${header}.${body}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    decodePem(privateKey),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, encoder.encode(unsigned));
  return `${unsigned}.${base64Url(new Uint8Array(signature))}`;
}
