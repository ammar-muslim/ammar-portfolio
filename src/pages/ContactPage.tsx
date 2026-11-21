import Header from '../components/Header'

function ContactPage() {
  return (
    <div className="min-h-screen bg-ink text-off-white">
      <Header />
      <main className="border-b border-lime bg-lime px-6 py-16 text-ink md:px-12 md:py-24 lg:px-16">
        <div className="mx-auto max-w-[var(--container-wide)]">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="mb-3 text-label font-semibold uppercase tracking-[0.16em]">Get in touch</p>
              <h1 id="contact-title" className="font-display text-display-lg font-bold leading-none">Contact</h1>
            </div>
            <span className="border border-ink/30 px-3 py-2 font-display text-sm">/01</span>
          </div>
          <div className="mt-14 grid items-end gap-12 lg:grid-cols-[1fr_auto]">
            <h2 className="max-w-3xl font-display text-display-lg font-bold leading-[0.9]">
              Let’s work<br />together.
            </h2>
            <div className="grid min-w-72 gap-2 border-t border-ink/30 pt-5">
              <span className="text-detail font-bold uppercase tracking-[0.12em]">Email</span>
              <a href="mailto:ammarsbus@gmail.com" className="break-all text-body-lg font-medium underline decoration-1 underline-offset-4">
                ammarsbus@gmail.com
              </a>
              <span className="mt-4 text-detail font-bold uppercase tracking-[0.12em]">Professional profiles</span>
              <div className="flex flex-wrap gap-5">
                <a href="https://www.linkedin.com/in/ammaremara/" target="_blank" rel="noopener noreferrer" className="text-body-lg font-medium underline decoration-1 underline-offset-4">LinkedIn</a>
                <a href="https://github.com/ammar-muslim" target="_blank" rel="noopener noreferrer" className="text-body-lg font-medium underline decoration-1 underline-offset-4">GitHub</a>
              </div>
            </div>
          </div>
        </div>
      </main>
      <footer className="px-6 md:px-12 lg:px-16">
        <div className="mx-auto flex max-w-[var(--container-wide)] items-center justify-between py-6 text-detail uppercase tracking-[0.12em] text-muted">
          <p>Ammar Emara</p>
          <p>© 2026</p>
        </div>
      </footer>
    </div>
  )
}

export default ContactPage