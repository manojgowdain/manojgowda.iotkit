import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPublishedProjectsForStatic, getPublishedProject } from "../../../lib/content";
import pageMetadata, { siteMeta } from "../../../lib/seo";
import { buildSeoDescription, buildSeoKeywords, buildSeoTitle } from "../../../lib/content-seo";
import { generateSoftwareApplicationSchema, generateBreadcrumbSchema } from "../../../lib/structured-data";
import type { Metadata } from 'next';

// Serve from the CDN cache (ISR) instead of rendering on every crawl.
export const revalidate = 300;

export async function generateStaticParams() {
  const { items: projects } = await getPublishedProjectsForStatic();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  if (!project) return { title: "Project not found", robots: { index: false } };

  const title = buildSeoTitle(project.seo_title, project.title);
  const description = buildSeoDescription(
    project.seo_description,
    [project.summary, project.description],
    `Explore the ${project.title} project by Manoj Gowda.`,
  );
  const imageUrl = project.image_url || siteMeta.logoUrl;

  return pageMetadata({
    title,
    description,
    path: `/projects/${project.slug}`,
    image: imageUrl,
    type: "website",
    section: "Technology",
    keywords: buildSeoKeywords(
      [project.title, ...(project.technologies || [])],
      `${project.summary || ""} ${project.description || ""}`,
    ),
    authors: ["Manoj Gowda"],
  });
}

export default async function ProjectDetailPage({ params }) {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  if (!project) notFound();

  const description = buildSeoDescription(
    project.seo_description,
    [project.summary, project.description],
    `Explore the ${project.title} project by Manoj Gowda.`,
  );
  const jsonLd = generateSoftwareApplicationSchema({
    name: project.title,
    description,
    image: project.image_url || siteMeta.logoUrl,
    url: `${siteMeta.siteUrl}/projects/${project.slug}`,
    technologies: project.technologies || [],
    datePublished: project.created_at,
    dateModified: project.updated_at,
    projectUrl: project.project_url,
    sourceUrl: project.source_url,
  });

  const breadcrumbs = generateBreadcrumbSchema([
    { name: "Home", url: siteMeta.siteUrl },
    { name: "Projects", url: `${siteMeta.siteUrl}/projects` },
    { name: project.title, url: `${siteMeta.siteUrl}/projects/${project.slug}` },
  ]);

  return (
    <main className="page-main section-wrap">
      <Link className="back-link" href="/projects"><ArrowLeft size={15} aria-hidden="true" /> All projects</Link>
      <article className="article-page">
        {project.image_url && (
          <div className="article-cover-wrapper">
            <Image
              className="article-cover"
              src={project.image_url}
              alt={project.title}
              width={800}
              height={450}
              priority
            />
          </div>
        )}
        {project.video_url && (
          <video className="article-cover" src={project.video_url} controls preload="metadata">
            Your browser does not support the video element.
          </video>
        )}
        <p className="eyebrow">PROJECT{project.is_featured ? " · FEATURED" : ""}</p>
        <h1>{project.title}</h1>
        <p className="article-excerpt">{project.summary}</p>
        {project.technologies?.length > 0 && (
          <ul className="tag-list" aria-label="Technologies">
            {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
        )}
        <div className="article-body">{project.description}</div>
        <div className="article-actions">
          {project.project_url && <a className="button button-primary" href={project.project_url} target="_blank" rel="noreferrer">Visit project <ArrowUpRight size={15} aria-hidden="true" /></a>}
          {project.source_url && <a className="text-link" href={project.source_url} target="_blank" rel="noreferrer">View source <ArrowUpRight size={15} aria-hidden="true" /></a>}
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumbs]).replace(/</g, "\\u003c") }}
        />
      </article>
    </main>
  );
}