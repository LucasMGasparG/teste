import { ReactNode } from 'react';

import { Separator } from '@/components/ui/separator';

import { HeaderBackButton } from './header-back-button';

type IChildren = {
  children: ReactNode;
};

function Root({ children }: IChildren) {
  return <div className="mx-auto w-full max-w-7xl p-5">{children}</div>;
}

function Header({ children }: IChildren) {
  return (
    <header>
      <div className="items-end justify-between">{children}</div>

      <Separator className="mt-4" />
    </header>
  );
}

function HeaderTitle({ children }: IChildren) {
  return (
    <h1 className="text-secondary-foreground mt-5 text-3xl font-medium">
      {children}
    </h1>
  );
}

function HeaderDescription({ children }: IChildren) {
  return (
    <p className="text-muted-foreground mt-4 max-w-md text-sm leading-relaxed">
      {children}
    </p>
  );
}

function Main({ children }: IChildren) {
  return <main className="mt-10 w-full justify-center gap-8">{children}</main>;
}

export const BasePage = {
  Root,
  Header,
  HeaderTitle,
  HeaderDescription,
  HeaderBackButton,
  Main,
};
