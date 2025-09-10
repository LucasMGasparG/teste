type ILanguage = {
  title: string;
  brand: string;
  code: string;
};

export const supportedLanguages = {
  available: [
    {
      title: 'English',
      brand: '🇺🇸',
      code: 'en-US',
    },
    {
      title: 'Español',
      brand: '🇪🇸',
      code: 'es-ES',
    },
    {
      title: 'Português',
      brand: '🇧🇷',
      code: 'pt-BR',
    },
  ] as ILanguage[],
  comingSoon: [] as ILanguage[],
};
