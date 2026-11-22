import type { FormEvent } from 'react'
import Header from '../components/Header'

function ContactPage() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const name = formData.get('name')
    const email = formData.get('email')
    const message = formData.get('message')
    const subject = `Portfolio contact from ${name}`
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`

    window.location.href = `mailto:ammarsbus@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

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
          <div className="mt-14 grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="flex flex-col justify-between gap-10">
              <h2 className="max-w-3xl font-display text-display-lg font-bold leading-[0.9]">
                Let’s work<br />together.
              </h2>
              <div className="grid gap-2 border-t border-ink/30 pt-5">
                <span className="text-detail font-bold uppercase tracking-[0.12em]">Email</span>
                <a href="mailto:ammarsbus@gmail.com" className="break-all text-body-lg font-medium underline decoration-1 underline-offset-4">
                  ammarsbus@gmail.com
                </a>
                <a
                  href="https://wa.me/201029167957"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 w-fit text-body-lg font-medium underline decoration-1 underline-offset-4"
                >
                  WhatsApp ↗
                </a>
                <span className="mt-4 text-detail font-bold uppercase tracking-[0.12em]">Professional profiles</span>
                <div className="flex flex-wrap gap-5">
                  <a href="https://www.linkedin.com/in/ammaremara/" target="_blank" rel="noopener noreferrer" className="text-body-lg font-medium underline decoration-1 underline-offset-4">LinkedIn</a>
                  <a href="https://github.com/ammar-muslim" target="_blank" rel="noopener noreferrer" className="text-body-lg font-medium underline decoration-1 underline-offset-4">GitHub</a>
                </div>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="grid gap-5 border-t border-ink/30 pt-5">
              <h3 className="text-detail font-bold uppercase tracking-[0.12em]">Send an email</h3>
              <label className="grid gap-2 text-detail font-bold uppercase tracking-[0.12em]">
                Name
                <input name="name" type="text" autoComplete="name" required className="w-full border border-ink/30 bg-transparent px-3 py-2 text-body font-normal normal-case tracking-normal" />
              </label>
              <label className="grid gap-2 text-detail font-bold uppercase tracking-[0.12em]">
                Email
                <input name="email" type="email" autoComplete="email" required className="w-full border border-ink/30 bg-transparent px-3 py-2 text-body font-normal normal-case tracking-normal" />
              </label>
              <label className="grid gap-2 text-detail font-bold uppercase tracking-[0.12em]">
                Message
                <textarea name="message" rows={5} required className="w-full resize-y border border-ink/30 bg-transparent px-3 py-2 text-body font-normal normal-case tracking-normal" />
              </label>
              <p className="text-detail">This opens a draft in your email app; the message is not sent automatically.</p>
              <button type="submit" className="w-fit border border-ink bg-ink px-5 py-3 text-label font-bold uppercase tracking-[0.12em] text-off-white">
                Open email app
              </button>
            </form>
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