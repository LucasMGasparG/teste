import {
  ForwardRefRenderFunction,
  InputHTMLAttributes,
  ReactNode,
  forwardRef,
} from 'react';
import { twMerge } from 'tailwind-merge';

type ISwitchProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  name: string;
  children?: ReactNode;
  error?: string;
};

const SwitchBase: ForwardRefRenderFunction<HTMLInputElement, ISwitchProps> = (
  { id, name, children, error, className, ...props }: ISwitchProps,
  ref,
) => (
  <div className="flex w-fit flex-col justify-center">
    <label
      htmlFor={id}
      data-disabled={props.disabled}
      className="relative inline-flex cursor-pointer items-center data-[disabled=true]:cursor-not-allowed"
    >
      <input
        type="radio"
        id={id}
        name={name}
        className="peer sr-only"
        ref={ref}
        {...props}
      />
      <div
        className={twMerge(
          "peer-checked:bg-blue-main h-5 w-9 rounded-full bg-zinc-400 peer-focus:ring-2 peer-focus:ring-blue-300 peer-focus:outline-none after:absolute after:top-[2px] after:left-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full",
          className,
        )}
      />
      <span className="ml-2 text-xs font-medium">{children}</span>
    </label>

    {error && (
      <span className="text-destructive block pl-1 text-xs leading-5">
        {error}
      </span>
    )}
  </div>
);

export const SwitchRadio = forwardRef(SwitchBase);
