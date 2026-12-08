import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';

import Loader from '@/components/Loader/Loader';
import css from './ProfilePage.module.css';
import { getMe } from '@/lib/api/serverApi';

const profileTitle = 'Profile | NoteHub';
const profileDescription = 'View and manage your NoteHub profile.';

export const metadata: Metadata = {
  title: profileTitle,
  description: profileDescription,
  openGraph: {
    title: profileTitle,
    description: profileDescription,
    url: `${process.env.SELF_HOST ?? 'http://localhost:3000'}/profile`,
    images: [
      {
        url: 'https://ac.goit.global/fullstack/react/notehub-og-meta.jpg',
        secureUrl: 'https://ac.goit.global/fullstack/react/notehub-og-meta.jpg',
        width: 860,
        height: 573,
        alt: 'NoteHub logo',
      },
    ],
  },
};

async function ProfileContent() {
  const user = await getMe();

  return (
    <main className={css.mainContent}>
      <div className={css.profileCard}>
        <div className={css.header}>
          <h1 className={css.formTitle}>Profile Page</h1>
          <Link href="/profile/edit" className={css.editProfileButton}>
            Edit Profile
          </Link>
        </div>
        <div className={css.avatarWrapper}>
          <Image
            src={user.avatar}
            alt="User Avatar"
            width={120}
            height={120}
            className={css.avatar}
          />
        </div>
        <div className={css.profileInfo}>
          <p>Username: {user.username}</p>
          <p>Email: {user.email}</p>
        </div>
      </div>
    </main>
  );
}

function ProfilePage() {
  return (
    <Suspense fallback={<Loader />}>
      <ProfileContent />
    </Suspense>
  );
}

export default ProfilePage;
