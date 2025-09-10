import { ReactNode } from 'react';

type IDropdownMenuGroupProps = {
  title: string;
  children: ReactNode;
};

export function DropdownGroup({ title, children }: IDropdownMenuGroupProps) {
  return (
    <div>
      <p className="w-max font-medium">{title}</p>

      <hr className="dark:bg-border bg-primary mb-2 h-px border-0" />

      <div className="text-muted-foreground flex w-max flex-col">
        {children}
      </div>
    </div>
  );
}
