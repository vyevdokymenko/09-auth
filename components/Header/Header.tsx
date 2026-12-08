import css from '@/components/Header/Header.module.css';
import Link from 'next/link';
import AuthNavigation from '@/components/AuthNavigation/AuthNavigation';

function Header() {
  return (
    <header className={css.header}>
      <Link href="/" className={css.navigationLink} aria-label="Home">
        NoteHub
      </Link>
      <nav aria-label="Main Navigation">
        <ul className={css.navigation}>
          <li className={css.navigationItem}>
            <Link href="/" className={css.navigationLink}>
              Home
            </Link>
          </li>
          <li className={css.navigationItem}>
            <Link href="/notes/filter/all" className={css.navigationLink}>
              Notes
            </Link>
          </li>
          <AuthNavigation />
        </ul>
      </nav>
    </header>
  );
}

export default Header;
