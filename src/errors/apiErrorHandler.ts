import { IApiErrorHandlerTranslationsType } from './apiErrorHandlerTranslationsType';

type IApiErrorHandlerParams = {
  errorCode?: string;
  defaultErrorMessage: string;
  t?: IApiErrorHandlerTranslationsType;
};

export function apiErrorHandler({
  errorCode,
  defaultErrorMessage,
  t,
}: IApiErrorHandlerParams): string {
  const codes = {
    EMAIL_ALREADY_EXISTS_IN_C2D: t
      ? t('email-already-exists-in-c2d')
      : 'Esse e-mail já existe na Chat2Desk',
    ERROR_WHEN_REGISTER_IN_C2D: t
      ? t('error-when-register-in-c2d')
      : 'Erro ao registrar empresa na Chat2Desk',
    WRONG_COMPANY_TOKEN: t
      ? t('wrong-company-token')
      : 'Não existe nenhuma empresa associada a este token',
    INTEGRATION_DOES_NOT_EXISTS: t
      ? t('integration-does-not-exist')
      : 'Integração não existe para o canal selecionado',
    INTERNAL_SERVER_ERROR: t
      ? t('internal-server-error')
      : 'Erro interno no servidor',
    CANNOT_ASSIGN_TO_OTHERS_OPERATORS: t
      ? t('cannot-assign-to-others-operators')
      : 'Você não tem permissão para atribuir este cliente para outros operadores',
    CLIENT_ALREADY_EXISTS: t
      ? t('client-already-exists')
      : 'Esse cliente já existe',
    COMPANY_ALREADY_EXISTS: t
      ? t('company-already-exists')
      : 'Essa empresa já existe',
    COMPANY_NAME_ALREADY_EXISTS: t
      ? t('company-name-already-exists')
      : 'Já existe uma empresa com este nome',
    CLIENT_NOT_EXISTS: t ? t('client-not-exists') : 'Esse cliente não existe',
    FORBIDDEN: t
      ? t('forbidden')
      : 'Você não possui permissão para realizar esta ação',
    ACCESS_FORBIDDEN: t
      ? t('access-forbidden')
      : 'Você não possui permissão para realizar esta ação',
    ROUTE_NOT_FOUND: t ? t('route-not-found') : 'Rota não encontrada',
    ROLE_NOT_FOUND: t ? t('role-not-found') : 'Função não encontrada',
    FORBIDDEN_USER: t
      ? t('forbidden-user')
      : 'Não é permitido realizar esta ação neste operador',
    FORBIDDEN_ROLE: t
      ? t('forbidden-role')
      : 'Não é possível atribuir esta função a este operador',
    DATABASE_ERROR: t ? t('database-error') : 'Erro no banco de dados',
    INTEGRATION_ALREADY_EXISTS: t
      ? t('integration-already-exists')
      : 'Já existe uma integração associada a este canal',
    WRONG_2FA_CODE: t ? t('wrong-2fa-code') : 'Código de autenticação inválido',
    CLIENT_NOT_ALLOWED_MASTER_LOGIN: t
      ? t('client-not-allowed-master-login')
      : 'O cliente não permite login em sua conta utilizando a senha mestra',
    CLEAN_QUEUES_NOT_FOUND: t
      ? t('clean-queues-not-found')
      : 'Não encontramos filas disponíveis para realizar esta ação',
    ERROR_CREATE_WHATSAPP_SESSION: t
      ? t('error-create-whatsapp-session')
      : 'Erro ao criar sessão na API do WhatsApp',
    ERROR_PARSE_AUDIO_FILE: t
      ? t('error-parse-audio-file')
      : 'Erro ao ler dado do áudio, tente novamente',
    ERROR_CONVERT_AUDIO: t
      ? t('error-convert-audio')
      : 'Erro ao converter áudio para MP3',
    ERROR_UPLOAD_AUDIO_FILE: t
      ? t('error-upload-audio-file')
      : 'Erro ao salvar audio',
    YOU_CANNOT_PERFORM_FEEDBACK_NOW: t
      ? t('you-cannot-perform-feedback-now')
      : 'Você enviou uma avaliação recentemente, portanto não é possível enviar uma nova neste momento',
    PHONE_OR_EMAIL_DOES_NOT_BELONG_TO_ANY_CUSTOMER: t
      ? t('phone-or-email-does-not-belong-to-any-customer')
      : 'O telefone ou email não pertence a nenhum cliente cadastrado em sua empresa',
    CHANNEL_ALREADY_INTEGRATED: t
      ? t('channel-already-integrated')
      : 'Este canal já possui integração em um de nossos serviços',
    TURNSTILE_TOKEN_INVALID: t
      ? t('invalid-captcha-token')
      : 'Não conseguimos validar o CAPTCHA',
    DEFAULT: defaultErrorMessage,
  };

  const code = errorCode as keyof typeof codes;

  return codes[code ?? 'DEFAULT'] ?? codes.DEFAULT;
}
