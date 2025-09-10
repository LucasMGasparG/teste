import Image from 'next/image';

type ILoadingProps = {
  heightFull?: boolean;
};

export function Loading({ heightFull }: ILoadingProps) {
  return (
    <div
      data-height-full={heightFull}
      className="flex h-screen items-center justify-center data-[height-full=true]:h-full"
    >
      <div className="bg-background relative flex h-32 w-32 items-center justify-center rounded-full shadow-2xl">
        <Image
          src="/assets/logo-sm.png"
          alt="Chat2Desk Logo"
          width={50}
          height={50}
          className="animate-bounce"
          priority
          unoptimized
        />

        <div className="border-secondary border-b-primary absolute inset-0 animate-spin rounded-full border-4" />
      </div>
    </div>
  );
}
