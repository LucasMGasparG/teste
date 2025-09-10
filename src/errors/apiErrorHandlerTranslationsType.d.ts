import { ReactNode } from 'react';

export type IApiErrorHandlerTranslationsType = {
  <TargetKey extends NamespacedMessageKeys<TranslatorMessages, Namespace>>(
    key: TargetKey,
    ...args: TranslateArgs<
      NamespacedValue<TranslatorMessages, Namespace, TargetKey>
    >
  ): string;
  rich<TargetKey extends NamespacedMessageKeys<TranslatorMessages, Namespace>>(
    key: TargetKey,
    ...args: TranslateArgs<
      NamespacedValue<TranslatorMessages, Namespace, TargetKey>,
      RichTagsFunction
    >
  ): ReactNode;
  markup<
    TargetKey extends NamespacedMessageKeys<TranslatorMessages, Namespace>,
  >(
    key: TargetKey,
    ...args: TranslateArgs<
      NamespacedValue<TranslatorMessages, Namespace, TargetKey>,
      MarkupTagsFunction
    >
  ): string;
  raw<TargetKey extends NamespacedMessageKeys<TranslatorMessages, Namespace>>(
    key: TargetKey,
  ): any;
  has<TargetKey extends NamespacedMessageKeys<TranslatorMessages, Namespace>>(
    key: TargetKey,
  ): boolean;
};
