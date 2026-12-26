import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { api, resolveAssetUrl } from './lib/api';
import { useParams } from 'react-router-dom';
import type { Project, Service, SiteSettings } from './lib/types';

export function PublicProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const { slug } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    if (slug) {
      api.getProject(slug, controller.signal).then(setProject).catch(() => setProject(null));
    } else {
      api.getProjects(controller.signal).then((data) => setProjects(Array.isArray(data) ? data : [])).catch(() => setProjects([]));
    }
    return () => controller.abort();
  }, [slug]);
  if (slug && project) {
    return (
      <main className="public-page">
        <PublicHeader />
        <section className="public-page-heading">
          <p>{project.category}</p>
          <h1>{project.title}</h1>
          {resolveAssetUrl(project.cover_image) && <img src={resolveAssetUrl(project.cover_image)} alt={`${project.title} project`} loading="eager" decoding="async" />}
          {project.description && <p>{project.description}</p>}
          {project.technologies && <p>Technologies: {project.technologies}</p>}
          {project.project_url && /^https?:\/\//i.test(project.project_url) && <a href={project.project_url} target="_blank" rel="noreferrer">View project <ArrowUpRight size={15} /></a>}
        </section>
      </main>
    );
  }
  return (
    <main className="public-page">
      <PublicHeader />
      <section className="public-page-heading"><p>Projects</p><h1>Selected work</h1></section>
      <div className="public-project-grid">
        {projects.map((project) => (
          <article key={project.id}>
            {resolveAssetUrl(project.cover_image) && <img src={resolveAssetUrl(project.cover_image)} alt={`${project.title} project`} loading="lazy" decoding="async" />}
            <p>{project.category}</p>
            <h2>{project.title}</h2>
            {project.description && <p>{project.description}</p>}
            {project.slug && <a href={`/projects/${project.slug}`}>View project <ArrowUpRight size={15} /></a>}
          </article>
        ))}
      </div>
    </main>
  );
}

export function PublicCompanyPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({});
  useEffect(() => {
    const controller = new AbortController();
    api.getServices(controller.signal).then((data) => setServices(Array.isArray(data) ? data : [])).catch(() => setServices([]));
    api.getSettings(controller.signal).then((data) => setSettings(data)).catch(() => setSettings({}));
    return () => controller.abort();
  }, []);
  return (
    <main className="public-page">
      <PublicHeader />
      <section className="public-page-heading">
        <p>Company</p>
        <h1>{settings.company_name?.trim() || 'Ian Mabruk Studio'}</h1>
        <p>{settings.company_description?.trim() || 'Digital engineering, creative technology and growth.'}</p>
      </section>
      <div className="public-service-grid">
        {services.filter((service) => service.active !== 0).map((service) => (
          <article key={service.id}>
            {resolveAssetUrl(service.image) && <img src={resolveAssetUrl(service.image)} alt="" loading="lazy" decoding="async" />}
            <h2>{service.title}</h2>
            <p>{service.description}</p>
          </article>
        ))}
      </div>
    </main>
  );
}

function PublicHeader() {
  return (
    <header className="public-nav public-page-nav">
      <a className="public-brand" href="/">IAN MABRUK</a>
      <nav className="public-nav-links" aria-label="Primary navigation">
        <a href="/">Home</a>
        <a href="/projects">Projects</a>
        <a href="/company">Company</a>
        <a href="/#contact">Contact</a>
      </nav>
    </header>
  );
}
