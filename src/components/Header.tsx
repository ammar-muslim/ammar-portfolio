import { useState } from 'react'
import logo from '../assets/images/logo.png'

const navigation = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'Contact', href: '/contact' },
]

function Header() {
  const [isOpen, setIsOpen] = useState(false)

  const closeMenu = () => setIsOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-ink/95 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-[var(--container-wide)] items-center justify-between px-6 md:px-12 lg:px-16">
        <a
          href="/"
          className="inline-flex items-center"
          aria-label="Ammar Emara, back to top"
        >
          <img src={logo} alt="" className="size-11 object-contain md:size-12" />
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link text-label font-semibold uppercase tracking-[0.14em] text-off-white/75"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="flex size-10 items-center justify-center border border-[var(--color-border)] md:hidden"
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setIsOpen((open) => !open)}
        >
          <span className="relative block h-4 w-5" aria-hidden="true">
            <span className={`absolute left-0 top-1 h-px w-5 bg-off-white transition-transform ${isOpen ? 'translate-y-[3px] rotate-45' : ''}`} />
            <span className={`absolute bottom-1 left-0 h-px w-5 bg-off-white transition-transform ${isOpen ? '-translate-y-[3px] -rotate-45' : ''}`} />
          </span>
        </button>
      </div>

      {isOpen && (
        <nav
          id="mobile-navigation"
          className="border-t border-[var(--color-border)] bg-ink px-6 py-5 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="grid">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className="border-b border-[var(--color-border)] py-4 font-display text-xl font-semibold"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}

export default Header
