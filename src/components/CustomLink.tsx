import Link, { LinkProps as NextLinkProps } from 'next/link';
import { HTMLAttributeAnchorTarget, ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

type ILinkProps = NextLinkProps & {
  children: ReactNode;
  href: string;
  target?: HTMLAttributeAnchorTarget;
  className?: string;
};

export function CustomLink({
  href,
  children,
  target,
  className,
  ...props
}: ILinkProps) {
  return (
    <Link
      className={twMerge(
        'text-secondary-foreground text-xs no-underline hover:underline',
        className,
      )}
      href={href}
      target={target}
      {...props}
    >
      {children}
    </Link>
  );
}
