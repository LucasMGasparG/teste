/* eslint-disable @typescript-eslint/naming-convention */
export type PaymentProvider =
  | 'PAGSEGURO'
  | 'MERCADOPAGO'
  | 'PICPAY'
  | 'PAGARME';

export interface PaymentAccount {
  id: string;
  provider: PaymentProvider;
  name: string;
  credentials: {
    token?: string;
    applicationId?: string;
    applicationKey?: string;
    [key: string]: unknown;
  };
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}
