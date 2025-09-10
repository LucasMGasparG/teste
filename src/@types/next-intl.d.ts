/* eslint-disable @typescript-eslint/naming-convention */
import ptBR from '../../public/translations/pt-BR.json';

declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof ptBR;
  }
}
