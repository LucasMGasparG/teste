'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Card } from '@/components/ui/card';

import { UpdateProfileForm } from './Form';
import { MyProfilePicture } from './Picture';

export function ProfileContainer() {
  const t = useTranslations('MyProfilePage');
  const [profilePictureColor, setProfilePictureColor] = useState<string>();

  return (
    <>
      <header
        className="flex h-80 w-full items-end justify-center"
        style={{ backgroundColor: profilePictureColor }}
      />

      <main className="mx-auto w-full max-w-7xl space-y-4 p-5">
        <MyProfilePicture
          onExtractProfilePictureColor={setProfilePictureColor}
        />

        <Card>
          <h1 className="border-border text-secondary-foreground mb-4 border-b-2 pb-2 text-3xl font-medium">
            {t('settings')}
          </h1>

          <UpdateProfileForm />
        </Card>
      </main>
    </>
  );
}
