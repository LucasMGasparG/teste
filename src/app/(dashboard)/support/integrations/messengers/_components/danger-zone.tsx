import { ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

type IProps = {
  children: ReactNode;
};

export function Root({ children }: IProps) {
  return <Card className="border-destructive/40">{children}</Card>;
}

type ITitleProps = {
  children: ReactNode;
};

function Title({ children }: ITitleProps) {
  return (
    <h1 className="text-destructive/80 text-2xl font-medium">{children}</h1>
  );
}

function GroupSeparator() {
  return <Separator />;
}

type IGroupProps = {
  children: ReactNode;
};

function Group({ children }: IGroupProps) {
  return <div className="flex items-center justify-between">{children}</div>;
}

function GroupTitle({ children }: IGroupProps) {
  return <p className="font-medium">{children}</p>;
}

function GroupDescription({ children }: IGroupProps) {
  return <p className="text-muted-foreground max-w-xl text-sm">{children}</p>;
}

export const DangerZone = {
  Root,
  Title,
  Group,
  GroupTitle,
  GroupDescription,
  GroupSeparator,
};
