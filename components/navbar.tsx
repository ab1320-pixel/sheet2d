import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';

export function Navbar() {
  return (
    <header className="border-b border-gray-200 dark:border-gray-800">
      <div className="container flex h-14 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-semibold">
            Next 14 Starter
          </Link>
          <nav className="hidden md:flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
            <Link href="/" className="hover:underline underline-offset-4">
              Home
            </Link>
            <Link href="#dashboard" className="hover:underline underline-offset-4">
              Dashboard
            </Link>
          </nav>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
