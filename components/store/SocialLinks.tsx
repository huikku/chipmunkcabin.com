'use client'

import styles from './store.module.css'

export interface SocialChannel {
  name: string
  href: string
  label: string
}

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@chipmunkcabin',
    label: 'Chipmunk Cabin on TikTok',
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@chipmunkcabin',
    label: 'Chipmunk Cabin on YouTube',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/chipmunkcabin',
    label: 'Chipmunk Cabin on Instagram',
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/profile.php?id=61558145392295',
    label: 'Chipmunk Cabin on Facebook',
  },
]

function SocialIcon({ name }: { name: string }) {
  switch (name) {
    case 'TikTok':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      )
    case 'YouTube':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81zM9.6 15.6V8.4l6.27 3.6-6.27 3.6z" />
        </svg>
      )
    case 'Instagram':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zm0-2.16C8.74 0 8.33.01 7.05.07 2.7.27.27 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zm0 10.16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z" />
        </svg>
      )
    case 'Facebook':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07z" />
        </svg>
      )
    default:
      return null
  }
}

export default function SocialLinks({
  variant = 'header',
}: {
  variant?: 'header' | 'pills' | 'footer'
}) {
  if (variant === 'pills') {
    return (
      <div className={styles.socialPills} aria-label="Follow Chipmunk Cabin">
        {SOCIAL_CHANNELS.map((ch) => (
          <a
            key={ch.name}
            href={ch.href}
            target="_blank"
            rel="noreferrer"
            aria-label={ch.label}
            className={styles.socialPill}
          >
            <SocialIcon name={ch.name} />
            <span>{ch.name}</span>
          </a>
        ))}
      </div>
    )
  }

  return (
    <div
      className={variant === 'footer' ? styles.socialIconsFooter : styles.socialIconsHeader}
      aria-label="Follow Chipmunk Cabin"
    >
      {SOCIAL_CHANNELS.map((ch) => (
        <a
          key={ch.name}
          href={ch.href}
          target="_blank"
          rel="noreferrer"
          aria-label={ch.label}
          title={ch.name}
          className={variant === 'footer' ? styles.socialIconBtnFooter : styles.socialIconBtn}
        >
          <SocialIcon name={ch.name} />
        </a>
      ))}
    </div>
  )
}
