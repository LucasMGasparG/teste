import { ChevronsDown, LucideProps } from 'lucide-react';
import { ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';

import './styles';

type ILink = {
  href?: string;
  text: string;
};

export type IGroup = {
  title: string;
  links: ILink[];
};

type IDropdownMenuProps = {
  icon: ForwardRefExoticComponent<
    Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
  >;
  cssGroupKey: string;
  hoverIcon: ForwardRefExoticComponent<
    Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
  >;
  title: string;
  children?: ReactNode;
};

export function DropdownMenu({
  children,
  icon: Icon,
  hoverIcon: HoverIcon,
  cssGroupKey,
  title,
}: IDropdownMenuProps) {
  return (
    <div
      className={`peer/${cssGroupKey} peer h-full group/${cssGroupKey} cursor-pointer`}
    >
      <div className="text-foreground relative z-50 flex h-full w-28 flex-col items-center justify-center bg-transparent text-lg">
        <Icon
          className={`group-hover/${cssGroupKey}:hidden text-secondary-foreground h-4 w-4`}
        />
        <HoverIcon
          className={`hidden group-hover/${cssGroupKey}:block text-secondary-foreground h-4 w-4`}
        />

        <div className="flex items-center gap-1">
          <span className="text-[14px]">{title}</span>

          {children && (
            <ChevronsDown className="text-secondary-foreground h-4 w-4" />
          )}
        </div>
      </div>

      {children && (
        <div
          className={`border-primary dark:border-border bg-accent dark:bg-card text-secondary-foreground invisible absolute top-[110%] left-1/2 z-50 flex w-fit min-w-[500px] -translate-x-1/2 cursor-default justify-center space-x-16 rounded-lg border-[1px] p-4 px-24 opacity-0 transition-all ease-out before:absolute before:bottom-[95%] before:h-4 before:w-full before:bg-transparent group-hover/${cssGroupKey}:visible group-hover/${cssGroupKey}:opacity-100`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
