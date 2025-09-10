'use client';

import { Camera, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef, useState, ChangeEvent } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { ButtonIcon } from '@/components/ui/button-icon';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { apiErrorHandler } from '@/errors/apiErrorHandler';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import { c2dApi } from '@/lib/c2dApi';

type IMyProfilePictureProps = {
  onExtractProfilePictureColor: (color: string) => void;
};

export function MyProfilePicture({
  onExtractProfilePictureColor,
}: IMyProfilePictureProps) {
  const t = useTranslations('MyProfilePage');
  const tApiErrorHandlerFile = useTranslations('ApiErrorHandlerFile');

  const { user, updateUser, authKey } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [profilePicturePreview, setProfilePicturePreview] = useState<string>();
  const [profilePictureFile, setProfilePictureFile] = useState<File>();

  const firstLetter = user?.firstName.charAt(0) ?? '';
  const secondLetter = user?.lastName.charAt(0) ?? '';

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  function handleGetProfilePictureColor() {
    if (user?.image && canvasRef.current && imageRef.current) {
      const canvas = canvasRef.current;
      const image = imageRef.current;
      const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

      canvas.width = image.width;
      canvas.height = image.height;

      ctx.drawImage(image, 0, 0, image.width, image.height);

      const imageData = ctx.getImageData(0, 0, image.width, image.height).data;

      const colorGroups: Record<string, number> = {};
      const colorGroupThreshold = 15;

      for (let i = 0; i < imageData.length; i += 4) {
        const r = imageData[i];
        const g = imageData[i + 1];
        const b = imageData[i + 2];

        const minColorFilter = 1;
        const maxColorFilter = 255;

        if (
          r > minColorFilter &&
          g > minColorFilter &&
          b > minColorFilter &&
          r < maxColorFilter &&
          g < maxColorFilter &&
          b < maxColorFilter
        ) {
          const colorGroupKey = `${Math.floor(
            r / colorGroupThreshold,
          )}-${Math.floor(g / colorGroupThreshold)}-${Math.floor(
            b / colorGroupThreshold,
          )}`;
          if (!colorGroups[colorGroupKey]) {
            colorGroups[colorGroupKey] = 0;
          }

          colorGroups[colorGroupKey] += 1;
        }
      }

      let maxCount = 0;
      let dominantColorGroup: string | undefined;

      Object.entries(colorGroups).forEach(([key, value]) => {
        if (value > maxCount) {
          maxCount = value;
          dominantColorGroup = key;
        }
      });

      if (dominantColorGroup) {
        const [r, g, b] = dominantColorGroup
          .split('-')
          .map(val => Number(val) * colorGroupThreshold);

        const rgbColor = `rgb(${r}, ${g}, ${b})`;

        onExtractProfilePictureColor(rgbColor);
      }
    } else {
      onExtractProfilePictureColor('#20639b');
    }
  }

  function handleSelectProfilePicture(event: ChangeEvent<HTMLInputElement>) {
    try {
      if (!event.target.files) {
        toast.error(t('select-file-error'));

        return;
      }

      const file = event.target.files[0];

      const blob = new Blob([file]);

      const url = URL.createObjectURL(blob);

      setProfilePicturePreview(url);
      setProfilePictureFile(file);

      Object.assign(event.target, {
        value: '',
      });
    } catch {
      toast.error(t('select-picture-error'));
    }
  }

  async function handleUploadProfilePicture() {
    try {
      setIsLoading(true);

      if (!profilePictureFile || !user) {
        toast.error(t('save-picture-error'));

        return;
      }

      const formData = new FormData();

      formData.append('avatar', profilePictureFile);

      const response = await c2dApi.put(
        `/api/operators/${user.c2dId}`,
        formData,
        {
          headers: {
            Authorization: `${user.c2dId}.${authKey}`,
          },
        },
      );

      await api.patch(`/users/profile-picture/${user.id}`, {
        url: response.data.avatar,
      });

      updateUser({ ...user, image: response.data.avatar });

      toast.success(t('picture-updated-success'));

      resetValues();

      setModalIsOpen(false);
    } catch (error) {
      const message = apiErrorHandler({
        errorCode: error.response?.data?.code,
        defaultErrorMessage: t('save-picture-error'),
        t: tApiErrorHandlerFile,
      });

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  function resetValues() {
    setProfilePictureFile(undefined);
    setProfilePicturePreview(undefined);
  }

  return (
    <>
      <div className="flex">
        <button
          type="button"
          aria-label={t('change-profile-picture')}
          onClick={() => setModalIsOpen(true)}
          className="group text-card-foreground border-border bg-card relative -mt-20 flex h-48 w-48 overflow-hidden rounded-full border-[6px] before:absolute before:top-full before:right-0 before:hidden before:h-2 before:w-14 group-hover:before:block"
        >
          {user?.image ? (
            <>
              <canvas ref={canvasRef} className="hidden" />

              <Image
                src={user.image}
                alt={`${user.firstName} ${user.lastName}`}
                ref={imageRef}
                width={192}
                height={192}
                blurDataURL="/assets/logo-sm.png"
                placeholder="blur"
                onLoad={handleGetProfilePictureColor}
                className="h-48 w-48 object-cover"
                unoptimized
              />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-full bg-inherit text-3xl text-inherit">
              {firstLetter + secondLetter}
            </div>
          )}

          <div className="invisible absolute flex h-full w-full flex-col items-center justify-center bg-inherit text-inherit opacity-0 transition-all duration-300 group-hover:visible group-hover:opacity-80">
            <Camera className="text-2xl" />

            <span className="text-xs">{t('change')}</span>
          </div>
        </button>

        <div className="ml-4">
          <p className="text-secondary-foreground text-4xl font-medium">
            {user?.firstName} {user?.lastName}
          </p>

          <p className="text-muted-foreground text-xs">{user?.email}</p>
        </div>
      </div>

      <Dialog
        open={modalIsOpen}
        onOpenChange={() => {
          setModalIsOpen(false);
          resetValues();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('change-profile-picture')}</DialogTitle>
            <DialogDescription>
              Forneça um feedback para a avaliação deste usuário sobre nosso
              painel
            </DialogDescription>
          </DialogHeader>

          <div className="mt-10 flex w-full flex-col items-center gap-10">
            {profilePicturePreview ? (
              <div className="flex w-full flex-col items-center justify-center">
                <Image
                  src={profilePicturePreview}
                  alt={t('profile-picture-preview')}
                  width={192}
                  height={192}
                  className="border-border h-48 w-48 rounded-full border object-contain"
                  unoptimized
                />

                <p className="mt-2 mb-4 text-sm">
                  {t('preview-picture-description')}
                </p>

                <ButtonIcon
                  type="button"
                  variant="destructive"
                  aria-label={t('change-profile-picture')}
                  onClick={resetValues}
                >
                  <X />
                </ButtonIcon>
              </div>
            ) : (
              <label
                htmlFor="profilePicture"
                className="border-border bg-card text-card-foreground flex h-48 w-48 cursor-pointer flex-col items-center justify-center rounded-full border border-dashed text-sm font-bold transition-colors duration-500"
              >
                <Camera className="mb-2 text-4xl" />
                {t('select-picture')}
              </label>
            )}

            <input
              className="invisible absolute"
              type="file"
              accept=".png,.jpeg,.jpg"
              name="profilePicture"
              id="profilePicture"
              onChange={handleSelectProfilePicture}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isLoading}
              onClick={() => {
                setModalIsOpen(false);
                resetValues();
              }}
            >
              {t('cancel')}
            </Button>
            <Button
              type="button"
              isLoading={isLoading}
              onClick={handleUploadProfilePicture}
            >
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
