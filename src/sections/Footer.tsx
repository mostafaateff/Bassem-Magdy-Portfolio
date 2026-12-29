import { useEffect, useRef, useState } from 'react';
import { Arrow } from '../components/Arrow';
import { ButtonFace, CopyIcon, DoneIcon, PhoneIcon } from '../components/Controls';
import { ChatIcon, MailIcon } from '../components/Icons';
import { pages } from '../components/Header';
import { Logo } from '../components/Logo';
import { Roll } from '../components/Roll';
import { fullName, mailHref, mailTarget, phoneHref, profile, whatsappHref } from '../data/profile';
import { gsap, revealLines, scrollTo, useMotion } from '../lib/motion';
import { GoLink } from '../lib/transition';

export function Footer() {
  const footer = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);

  useMotion(footer, (root) => {
    revealLines('h2 .mask > *', root, 'top 65%');
    gsap.from('.contact-row', { '--line': 0, duration: 1.4, ease: 'expo.inOut', stagger: 0.12, scrollTrigger: { trigger: '.contact-rows', start: 'top 85%' } });
  });

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  };

  return (
    <footer ref={footer} className="footer dark" id="contact" data-tone="ink">
      <div className="contact grid">
        <h2>
          <span className="mask">
            <span>Let’s build your</span>
          </span>
          <span className="mask">
            <span>next stand</span>
          </span>
        </h2>

        <div className="contact-rows">
          <div className="contact-row">
            <span className="contact-icon" aria-hidden="true">
              <MailIcon />
            </span>
            <span className="contact-label">Email</span>
            <a className="contact-value" href={mailHref} target={mailTarget} rel="noreferrer">
              {profile.email}
            </a>
            <div className="contact-keys">
              <button className="button" onClick={copy} data-told={copied !== null} data-done={copied === 'yes'}>
                <ButtonFace icon={copied === 'yes' ? <DoneIcon /> : <CopyIcon />}>
                  <span aria-live="polite">{copied === 'yes' ? 'Copied' : copied === 'failed' ? 'Select it to copy' : 'Copy'}</span>
                </ButtonFace>
              </button>
            </div>
          </div>
          <div className="contact-row">
            <span className="contact-icon" aria-hidden="true">
              <ChatIcon />
            </span>
            <span className="contact-label">Mobile and WhatsApp</span>
            <a className="contact-value" href={whatsappHref} target="_blank" rel="noreferrer" aria-label={`Chat on WhatsApp, ${profile.phone}`}>
              {profile.phone}
            </a>
            <div className="contact-keys">
              <a className="round" href={phoneHref} aria-label={`Call ${profile.phone}`} title="Call">
                <PhoneIcon />
              </a>
              <a className="button" href={whatsappHref} target="_blank" rel="noreferrer">
                <ButtonFace icon={<ChatIcon />}>WhatsApp</ButtonFace>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-base">
        <div className="footer-id">
          <Logo />
          <p>
            {profile.title}
            <br />
            {profile.location}. {profile.region}
          </p>
        </div>
        <nav aria-label="Footer">
          {pages.map((p) => (
            <GoLink key={p.to} to={p.to}>
              <Roll>{p.label}</Roll>
            </GoLink>
          ))}
          {profile.links.map((l) => (
            <a key={l.label} href={l.url}>
              <Roll>{l.label}</Roll>
            </a>
          ))}
        </nav>
        <button className="round to-top" onClick={() => scrollTo(0)} aria-label="Back to the top">
          <Arrow up />
        </button>
      </div>

      <div className="footer-end">
        <span>
          © {new Date().getFullYear()} {fullName}
        </span>
        <span>All client names and logos belong to their owners</span>
      </div>
    </footer>
  );
}
