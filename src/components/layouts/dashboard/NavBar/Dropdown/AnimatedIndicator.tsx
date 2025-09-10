export function DropdownAnimatedIndicator() {
  return (
    <div className="bg-secondary dark:after:bg-foreground after:bg-primary absolute z-40 hidden h-full w-28 transition-all duration-500 peer-hover:block peer-hover:opacity-100 peer-hover/chat:left-[calc(112px_*_0)] peer-hover/company:left-[calc(112px_*_2)] peer-hover/integrations:left-[calc(112px_*_1)] peer-hover/rating:left-[calc(112px_*_3)] peer-hover/support:left-[calc(112px_*_4)] after:absolute after:bottom-0 after:h-1 after:w-full after:rounded-t-lg" />
  );
}
