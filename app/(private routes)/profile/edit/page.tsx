'use client';

import css from './EditProfilePage.module.css';
import { useAuthStore } from '@/lib/store/authStore';
import { updateMe } from '@/lib/api/clientApi';
import { ApiError } from '@/lib/api/api';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

function EditProfilePage() {
  const user = useAuthStore(state => state.user);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const setUser = useAuthStore(state => state.setUser);

  const handleSubmit = async (formData: FormData) => {
    if (user) {
      const username = formData.get('username') as string;
      const email = user.email;

      setError('');
      setIsLoading(true);

      try {
        const user = await updateMe({ email, username });

        setUser(user);

        router.push('/profile');
      } catch (error) {
        setError((error as ApiError).response?.data.error ?? (error as ApiError).message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleCancel = () => {
    router.push('/profile');
  };

  return (
    <>
      {user && (
        <main className={css.mainContent}>
          <div className={css.profileCard}>
            <h1 className={css.formTitle}>Edit Profile</h1>

            <Image
              src={user.avatar}
              alt="User Avatar"
              width={120}
              height={120}
              className={css.avatar}
            />

            <form className={css.profileInfo} action={handleSubmit}>
              <div className={css.usernameWrapper}>
                <label htmlFor="username">Username:</label>
                <input
                  id="username"
                  type="text"
                  name="username"
                  className={css.input}
                  defaultValue={user.username}
                  disabled={isLoading}
                />
              </div>

              <p>Email: {user.email}</p>

              <div className={css.actions}>
                <button type="submit" className={css.saveButton} disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save'}
                </button>
                <button
                  type="button"
                  className={css.cancelButton}
                  disabled={isLoading}
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
              {error && (
                <p className={css.error} role="alert">
                  {error}
                </p>
              )}
            </form>
          </div>
        </main>
      )}
    </>
  );
}

export default EditProfilePage;
