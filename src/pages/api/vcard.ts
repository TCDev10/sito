import type { APIRoute } from 'astro';
import { CARD } from '../../config/card.config';

export const prerender = false;

const escapeVCard = (value: string) => value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

export const GET: APIRoute = () => {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N;CHARSET=UTF-8:Caliò;Riccardo;;;`,
    `FN;CHARSET=UTF-8:${escapeVCard(CARD.name)}`,
    `ORG:${escapeVCard(CARD.brand)}`,
    `TITLE:${escapeVCard(CARD.role)}`,
    `TEL;TYPE=CELL,VOICE:${CARD.phone.replace(/\s/g, '')}`,
    `EMAIL;TYPE=INTERNET:${CARD.email}`,
    `URL:${CARD.website}`,
    `URL:${CARD.cardUrl}`,
    `URL;TYPE=GitHub:${CARD.github}`,
    'END:VCARD',
  ];
  return new Response(`${lines.join('\r\n')}\r\n`, {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="Riccardo_Calio_TCDev.vcf"',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
