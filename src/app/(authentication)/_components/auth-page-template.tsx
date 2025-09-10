import { ReactNode } from 'react';

import { Chat2DeskLogo } from '@/components/Chat2DeskLogo';

type IProps = {
  formTitle: string;
  formDescription: string;
  children: ReactNode;
};

export function AuthPageTemplate({
  children,
  formDescription,
  formTitle,
}: IProps) {
  return (
    <main className="flex w-full max-w-[900px] overflow-hidden rounded-xl shadow-sm">
      <section className="bg-primary flex flex-1 flex-col justify-center p-4 text-center">
        <div className="bg-card mx-auto flex h-20 w-20 items-center justify-center rounded-full">
          <Chat2DeskLogo />
        </div>

        <h1 className="text-primary-foreground mt-8 text-2xl font-medium">
          {formTitle}
        </h1>

        <p className="text-primary-foreground mx-auto mt-2 max-w-64 text-center text-sm font-light">
          {formDescription}
        </p>
      </section>

      {children}
    </main>
  );
}
