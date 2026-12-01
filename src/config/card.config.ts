const CARD_ORIGIN = 'https://tcdev.xyz';
const assetPath = (name: string) => `/images/card/${name}?v=1`;
const assetUrl = (name: string) => `${CARD_ORIGIN}${assetPath(name)}`;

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
  website: CARD_ORIGIN,
  cardUrl: `${CARD_ORIGIN}/card`,
  github: 'https://github.com/TCDev10/',
  githubHandle: '@TCDev10',
  walletBackground: '#142952',
  assets: {
    walletWideLogoUrl: assetUrl('wallet-wide.png'),
    walletHeroUrl: `${CARD_ORIGIN}/logo.jpg`,
    avatarUrl: `${CARD_ORIGIN}/logo.jpg`,
    avatarPath: '/logo.webp',
    inktimelyWalletBannerUrl: `${CARD_ORIGIN}/banner_logo_inktimely.png`,
    googleWalletBadgePath: assetPath('google-wallet-it.svg'),
  },
  projects: [
    {
      title: 'InkTimely',
      subtitle: 'Scopri dove si trova il tuo bus in tempo reale.',
      url: 'https://inktimely.tcdev.xyz',
      imageUrl: `${CARD_ORIGIN}/logo_inktimely.png`,
      imagePath: '/logo_inktimely.webp',
      bannerPath: '/banner_logo_inktimely.webp',
    },
    {
      title: 'AutoDesign',
      subtitle: 'Crea il tuo sito con l’AI. Iscriviti alla lista d’attesa.',
      url: 'https://autodesign.tcdev.xyz',
      imageUrl: assetUrl('autodesign.png'),
      imagePath: assetPath('autodesign.png'),
      bannerPath: null,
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
    // Everyone who scans the business card can save the same Wallet object.
    multipleDevicesAndHoldersAllowedStatus: 'MULTIPLE_HOLDERS',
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
    header: { defaultValue: { language: 'it', value: CARD.name } },
    hexBackgroundColor: CARD.walletBackground,
    heroImage: {
      sourceUri: { uri: CARD.assets.walletHeroUrl },
      contentDescription: { defaultValue: { language: 'it', value: 'Logo TCDev' } },
    },
    wideLogo: {
      sourceUri: { uri: CARD.assets.walletWideLogoUrl },
      contentDescription: { defaultValue: { language: 'it', value: 'Logo InkTimely su sfondo blu' } },
    },
    logo: {
      sourceUri: { uri: CARD.assets.avatarUrl },
      contentDescription: { defaultValue: { language: 'it', value: CARD.brand } },
    },
    imageModulesData: [{
      id: 'inktimely-banner',
      mainImage: {
        sourceUri: { uri: CARD.assets.inktimelyWalletBannerUrl },
        contentDescription: { defaultValue: { language: 'it', value: 'Banner InkTimely' } },
      },
    }],
    barcode: { type: 'QR_CODE', value: CARD.cardUrl, alternateText: CARD.cardUrl },
    textModulesData: [
      { id: 'row1left', header: 'Email', body: CARD.email },
      { id: 'row1right', header: 'Telefono', body: CARD.phoneDisplay },
      { id: 'row2left', header: 'Sito', body: 'tcdev.xyz' },
      { id: 'row2right', header: 'GitHub', body: CARD.githubHandle },
    ],
    linksModuleData: {
      uris: [
        { id: 'phone', uri: `tel:${CARD.phone.replace(/\s/g, '')}`, description: 'Telefono' },
        { id: 'email', uri: `mailto:${CARD.email}`, description: 'Email' },
        { id: 'github', uri: CARD.github, description: 'GitHub' },
        { id: 'website', uri: CARD.website, description: 'Sito TCDev' },
      ],
    },
  };
}
