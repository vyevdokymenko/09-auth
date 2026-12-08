'use client';

import css from './ProfilePage.module.css';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store/authStore';

function ProfilePage() {
  const user = useAuthStore(state => state.user);
  const isAuthResolved = useAuthStore(state => state.isAuthResolved);

  return (
    <>
      {isAuthResolved && user && (
        <main className={css.mainContent}>
          <div className={css.profileCard}>
            <div className={css.header}>
              <h1 className={css.formTitle}>Profile Page</h1>
              <Link href="/profile/edit" className={css.editProfileButton}>
                Edit Profile
              </Link>
            </div>
            <div className={css.avatarWrapper}>
              <img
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
      )}
    </>
  );
}

export default ProfilePage;
