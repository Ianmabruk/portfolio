import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { api, resolveAssetUrl } from './lib/api';
import { HERO_SLIDES } from './config/heroSlides';
import type { SocialLink } from './lib/types';

type ProfileSettings = {
  about_name?: string;
  about_title?: string;
  about_bio?: string;
  about_image?: string;
  about_skills?: string;
  contact_email?: string;
  contact_phone?: string;
  profile_long_bio?: string;
  profile_location?: string;
  profile_github?: string;
  profile_linkedin?: string;
  profile_resume?: string;
};

export default function PortfolioSite() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [settings, setSettings] = useState<ProfileSettings>({});
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    HERO_SLIDES.slice(1).forEach((slide) => {
      const image = new Image();
      image.src = slide.src;
    });
    const timer = window.setInterval(
      () => setActiveSlide((current) => (current + 1) % HERO_SLIDES.length),
      6000,
    );
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    api.getSettings(controller.signal).then((data) => setSettings(data)).catch(() => setSettings({}));
    api.getSocialLinks(controller.signal).then((data) => setSocialLinks(Array.isArray(data) ? data.filter((link) => link.active !== 0) : [])).catch(() => setSocialLinks([]));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const profileImage = resolveAssetUrl(settings.about_image);
  const profileName = settings.about_name?.trim() || 'Ian Mabruk';
  const profileTitle = settings.about_title?.trim() || 'Software Engineer';
  const shortBio = settings.about_bio?.trim() || 'I design and engineer practical digital products.';

  return (
    <div className="public-site">
      <header className="public-nav">
        <a className="public-brand" href="/" aria-label="Ian Mabruk home">IAN MABRUK</a>
        <nav className="public-nav-links" aria-label="Primary navigation">
          <a href="/">Home</a>
          <a href="/projects">Projects</a>
          <a href="/company">Company</a>
          <a href="#contact">Contact</a>
        </nav>
        <button className="public-menu-button" type="button" aria-expanded={menuOpen} aria-controls="public-mobile-menu" aria-label="Toggle navigation" onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {menuOpen && (
        <nav id="public-mobile-menu" className="public-mobile-menu" aria-label="Mobile navigation">
          <a href="/" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="/projects" onClick={() => setMenuOpen(false)}>Projects</a>
          <a href="/company" onClick={() => setMenuOpen(false)}>Company</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>
      )}

      <main>
        <section className="cinematic-home-hero" aria-label="Ian Mabruk visual presentation">
          {HERO_SLIDES.map((slide, index) => (
            <img
              key={slide.src}
              className={`home-hero-slide ${activeSlide === index ? 'is-active' : ''}`}
              src={slide.src}
              alt=""
              width={index === 0 ? 934 : index === 1 ? 736 : 1080}
              height={index === 0 ? 1200 : index === 1 ? 1298 : 1920}
              loading="eager"
              decoding="async"
              style={{ objectPosition: slide.position }}
            />
          ))}
        </section>

        <section className="profile-section" aria-labelledby="profile-name">
          <div className="profile-photo-wrap">
            {profileImage ? (
              <img className="profile-photo" src={profileImage} alt={`${profileName}, ${profileTitle}`} loading="lazy" decoding="async" />
            ) : (
              <div className="profile-photo profile-photo-placeholder" aria-label="Profile photo not set">{profileName.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
            )}
          </div>
          <div className="profile-copy">
            <p className="profile-title">{profileTitle}</p>
            <h1 id="profile-name">{profileName}</h1>
            <p className="profile-bio">{settings.profile_long_bio?.trim() || shortBio}</p>
            {settings.profile_location && <p className="profile-meta">{settings.profile_location}</p>}
            {settings.about_skills && <p className="profile-skills">{settings.about_skills}</p>}
            <div className="profile-links">
              {settings.profile_github && <a href={settings.profile_github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14} /></a>}
              {settings.profile_linkedin && <a href={settings.profile_linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={14} /></a>}
              {settings.profile_resume && <a href={resolveAssetUrl(settings.profile_resume)} target="_blank" rel="noreferrer">Resume <ArrowUpRight size={14} /></a>}
              {settings.contact_email && <a href={`mailto:${settings.contact_email}`}>Email <ArrowUpRight size={14} /></a>}
            </div>
          </div>
        </section>

      </main>

      <footer id="contact" className="public-footer">
        <a href={settings.contact_email ? `mailto:${settings.contact_email}` : 'mailto:ianmabruk3@gmail.com'}>Contact <ArrowUpRight size={16} /></a>
        {socialLinks.map((link) => (
          /^https?:\/\//i.test(link.url) && <a key={link.id} href={link.url} target="_blank" rel="noreferrer">{link.platform}</a>
        ))}
      </footer>
    </div>
  );
}
