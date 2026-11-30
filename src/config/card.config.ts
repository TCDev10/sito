/** Single source of truth for the public business card, vCard, and Wallet pass. */
export const CARD = {
  name: 'Riccardo Caliò',
  brand: 'TCDev',
  role: 'Full-Stack Developer & Maker',
  location: 'Dalmine / Bergamo, IT',
  bio: 'Sviluppo web e strumenti AI in locale, progetto hardware embedded e mi occupo di fotografia.',
  email: 'email@tcdev.xyz',
  phone: '+39 350 539 1029',
  phoneDisplay: '350 539 1029',
  website: 'https://tcdev.xyz',
  cardUrl: 'https://tcdev.xyz/card',
  github: 'https://github.com/TCDev10/',
  walletBackground: '#142952',
  badge: 'Silver',
  // Temporary images: replace these URLs when final card artwork is ready.
  assets: {
    walletWideLogoUrl:
      'https://cdn.discordapp.com/attachments/1263133094832242823/1576729847869481060/Banner_LinkedIn_-_Studio_di_design_-_Elegante_fiori_e_rosa.png?ex=6b0dfb99&is=6b0caa19&hm=a2af8e4890cef07db62aacc36dcf85f4fcf9d74e83d727529eb9759b214e3a0d&',
    walletHeroUrl:
      'https://cdn.discordapp.com/attachments/1263133094832242823/1576734139372019952/Banner_LinkedIn_-_Studio_di_design_-_Elegante_fiori_e_rosa_1584_x_1584_px_2.png?ex=6b0dff99&is=6b0cae19&hm=73efa22ae0be5b47f660198d949c5a5b12c0a1df3d9d24c17ee17e1d53bbabb5&',
    avatarUrl: 'https://tcdev.xyz/logo.jpg',
    coverBannerUrl:
      'https://cdn.discordapp.com/attachments/1263133094832242823/1576734139372019952/Banner_LinkedIn_-_Studio_di_design_-_Elegante_fiori_e_rosa_1584_x_1584_px_2.png?ex=6b0dff99&is=6b0cae19&hm=73efa22ae0be5b47f660198d949c5a5b12c0a1df3d9d24c17ee17e1d53bbabb5&',
  },
  projects: [
    {
      title: 'InkTimely',
      subtitle: 'Che fine ha fatto il bus? con InkTimely lo sai in tempo reale!',
      url: 'https://inktimely.tcdev.xyz',
      imageUrl:
        'https://cdn.discordapp.com/attachments/1263133094832242823/1576732366335119390/Senza_titolo_1110_x_1110_px.png?ex=6b0dfdf2&is=6b0cac72&hm=aff31424fe320a4fb8661b2a338e568fbc0e478ff523937cb7eb6ddf3b4d2614&',
    },
    {
      title: 'AutoDesign',
      subtitle:
        'La tua idea trasformata in un sito dal design curato. AutoDesign ti aiuta a crearlo con l’AI. Unisciti alla waitlist.',
      url: 'https://autodesign.tcdev.xyz',
      imageUrl: 'https://autodesign.tcdev.xyz/brand/autodesign-logo.png',
    },
  ],
  cardLinks: [
    {
      title: 'InkTimely',
      subtitle: 'Bus in tempo reale',
      url: 'https://inktimely.tcdev.xyz',
      imageUrl:
        'https://cdn.discordapp.com/attachments/1263133094832242823/1576732366335119390/Senza_titolo_1110_x_1110_px.png?ex=6b0dfdf2&is=6b0cac72&hm=aff31424fe320a4fb8661b2a338e568fbc0e478ff523937cb7eb6ddf3b4d2614&',
    },
    {
      title: 'AutoDesign',
      subtitle: 'AI Website Builder',
      url: 'https://autodesign.tcdev.xyz',
      imageUrl: 'https://autodesign.tcdev.xyz/brand/autodesign-logo.png',
    },
    {
      title: 'Portfolio Completo',
      subtitle: 'tcdev.xyz',
      url: 'https://tcdev.xyz',
      imageUrl: 'https://cdn.discordapp.com/attachments/1263133094832242823/1576729847869481060/Banner_LinkedIn_-_Studio_di_design_-_Elegante_fiori_e_rosa.png?ex=6b0dfb99&is=6b0caa19&hm=a2af8e4890cef07db62aacc36dcf85f4fcf9d74e83d727529eb9759b214e3a0d&',
    },
  ],
} as const;

export function walletClassId(issuerId: string) {
  return `${issuerId}.tcdev_riccardo_calio`;
}

export function walletObjectId(issuerId: string) {
  return `${issuerId}.riccardo_calio_tcdev`;
}

export function walletClassPayload(issuerId: string) {
  return {
    id: walletClassId(issuerId),
    issuerName: CARD.brand,
    homepageUri: { uri: CARD.cardUrl, description: 'TCDev' },
    heroImage: {
      sourceUri: { uri: CARD.assets.walletHeroUrl },
      contentDescription: { defaultValue: { language: 'it', value: `${CARD.name} cover` } },
    },
    valueAddedModuleData: CARD.projects.map((project) => ({
      header: { defaultValue: { language: 'it', value: project.title } },
      body: { defaultValue: { language: 'it', value: project.subtitle } },
      image: {
        sourceUri: { uri: project.imageUrl },
        contentDescription: { defaultValue: { language: 'it', value: project.title } },
      },
      uri: project.url,
    })),
    classTemplateInfo: {
      cardTemplateOverride: {
        cardRowTemplateInfos: [
          {
            twoItems: {
              startItem: { firstValue: { fields: [{ fieldPath: "object.textModulesData['row1left']" }] } },
              endItem: { firstValue: { fields: [{ fieldPath: "object.textModulesData['row1right']" }] } },
            },
          },
          {
            twoItems: {
              startItem: { firstValue: { fields: [{ fieldPath: "object.textModulesData['row2left']" }] } },
              endItem: { firstValue: { fields: [{ fieldPath: "object.textModulesData['row2right']" }] } },
            },
          },
        ],
      },
    },
  };
}

export function walletObjectPayload(issuerId: string) {
  return {
    id: walletObjectId(issuerId),
    classId: walletClassId(issuerId),
    state: 'ACTIVE',
    cardTitle: { defaultValue: { language: 'it', value: CARD.brand } },
    subheader: { defaultValue: { language: 'it', value: CARD.brand } },
    header: { defaultValue: { language: 'it', value: CARD.name } },
    hexBackgroundColor: CARD.walletBackground,
    heroImage: {
      sourceUri: { uri: CARD.assets.walletHeroUrl },
      contentDescription: { defaultValue: { language: 'it', value: `${CARD.name} cover` } },
    },
    wideLogo: {
      sourceUri: { uri: CARD.assets.walletWideLogoUrl },
      contentDescription: { defaultValue: { language: 'it', value: `${CARD.brand} banner` } },
    },
    logo: {
      sourceUri: { uri: CARD.assets.avatarUrl },
      contentDescription: { defaultValue: { language: 'it', value: CARD.brand } },
    },
    barcode: { type: 'QR_CODE', value: CARD.cardUrl, alternateText: CARD.cardUrl },
    textModulesData: [
      { id: 'row1left', header: 'Email', body: CARD.email },
      { id: 'row1right', header: 'Telefono', body: CARD.phoneDisplay },
      { id: 'row2left', header: 'Sito', body: 'tcdev.xyz' },
      { id: 'row2right', header: 'Type', body: CARD.badge },
    ],
    linksModuleData: {
      uris: [
        { uri: 'tel:+393505391029', description: 'Telefono' },
        { uri: `mailto:${CARD.email}`, description: 'Mail' },
        { uri: CARD.github, description: 'GitHub' },
        { uri: CARD.website, description: 'TCDev website' },
      ],
    },
  };
}
