import type { APIRoute } from 'astro';
import { walletObjectId } from '../../config/card.config';
import { readWalletConfig, signRs256Jwt } from '../../lib/wallet';

export const prerender = false;

export const GET: APIRoute = async ({ locals, request }) => {
  const runtimeEnv = locals.runtime?.env;
  const config = readWalletConfig({
    GOOGLE_WALLET_ISSUER_ID: runtimeEnv?.GOOGLE_WALLET_ISSUER_ID ?? import.meta.env.GOOGLE_WALLET_ISSUER_ID,
    GOOGLE_WALLET_SERVICE_ACCOUNT_JSON: runtimeEnv?.GOOGLE_WALLET_SERVICE_ACCOUNT_JSON ?? import.meta.env.GOOGLE_WALLET_SERVICE_ACCOUNT_JSON,
    GOOGLE_WALLET_CLIENT_EMAIL: runtimeEnv?.GOOGLE_WALLET_CLIENT_EMAIL ?? import.meta.env.GOOGLE_WALLET_CLIENT_EMAIL,
    GOOGLE_WALLET_PRIVATE_KEY: runtimeEnv?.GOOGLE_WALLET_PRIVATE_KEY ?? import.meta.env.GOOGLE_WALLET_PRIVATE_KEY,
  });

  if (config.missing.length || !config.serviceAccount || !config.issuerId) {
    return Response.json(
      {
        error: 'Configurazione Google Wallet mancante o non valida.',
        missing: config.missing,
      },
      { status: 503 },
    );
  }

  try {
    const now = Math.floor(Date.now() / 1000);
    const jwt = await signRs256Jwt(
      {
        iss: config.serviceAccount.client_email,
        aud: 'google',
        typ: 'savetowallet',
        iat: now,
        origins: ['https://tcdev.xyz', 'http://localhost:3000'],
        payload: {
          // Google documents a safe encoded JWT limit of 1,800 characters.
          // The complete class and object are synchronized by the CLI; reference the existing object here.
          genericObjects: [{ id: walletObjectId(config.issuerId) }],
        },
      },
      config.serviceAccount.private_key,
    );
    if (jwt.length >= 1800) {
      return Response.json(
        { error: 'Il link Google Wallet supera la lunghezza sicura di 1.800 caratteri.' },
        { status: 500 },
      );
    }
    const saveUrl = `https://pay.google.com/gp/v/save/${jwt}`;
    if (new URL(request.url).searchParams.get('redirect') === 'true') {
      return Response.redirect(saveUrl, 302);
    }
    return Response.json({ saveUrl });
  } catch {
    return Response.json(
      { error: 'Impossibile firmare il pass Google Wallet. Verifica la chiave privata e il Service Account configurati.' },
      { status: 500 },
    );
  }
};
