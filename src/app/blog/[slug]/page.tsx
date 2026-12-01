import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublishedPostsForStatic, getPublishedPost } from "../../../lib/content";
import pageMetadata, { siteMeta } from "../../../lib/seo";
import { buildSeoDescription, buildSeoKeywords, buildSeoTitle } from "../../../lib/content-seo";
import { generateBlogPostingSchema, generateBreadcrumbSchema } from "../../../lib/structured-data";
import type { Metadata } from 'next';

// Serve from the CDN cache (ISR) instead of rendering on every crawl.
export const revalidate = 300;

export async function generateStaticParams() {
  const { items: posts } = await getPublishedPostsForStatic();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: "Article not found", robots: { index: false } };

  const title = buildSeoTitle(post.seo_title, post.title);
  const description = buildSeoDescription(
    post.seo_description,
    [post.excerpt, post.body],
    `Read ${post.title} by Manoj Gowda.`,
  );
  const imageUrl = post.cover_image_url || siteMeta.logoUrl;

  return pageMetadata({
    title,
    description,
    path: `/blog/${post.slug}`,
    image: imageUrl,
    type: "article",
    publishedTime: post.published_at || undefined,
    modifiedTime: post.updated_at || undefined,
    section: "Technology",
    keywords: buildSeoKeywords([post.title, ...(post.tags || [])], `${post.excerpt || ""} ${post.body || ""}`),
    authors: ["Manoj Gowda"],
  });
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  const description = buildSeoDescription(
    post.seo_description,
    [post.excerpt, post.body],
    `Read ${post.title} by Manoj Gowda.`,
  );
  const keywords = buildSeoKeywords([post.title, ...(post.tags || [])], `${post.excerpt || ""} ${post.body || ""}`);
  const jsonLd = generateBlogPostingSchema({
    title: post.title,
    description,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    image: post.cover_image_url || siteMeta.logoUrl,
    authorName: "Manoj Gowda",
    url: `${siteMeta.siteUrl}/blog/${post.slug}`,
    tags: keywords,
  });

  const breadcrumbs = generateBreadcrumbSchema([
    { name: "Home", url: siteMeta.siteUrl },
    { name: "Writing", url: `${siteMeta.siteUrl}/blog` },
    { name: post.title, url: `${siteMeta.siteUrl}/blog/${post.slug}` },
  ]);

  return (
    <main className="page-main section-wrap">
      <Link className="back-link" href="/blog"><ArrowLeft size={15} aria-hidden="true" /> All writing</Link>
      <article className="article-page">
        {post.cover_image_url && (
          <div className="article-cover-wrapper">
            <Image
              className="article-cover"
              src={post.cover_image_url}
              alt={post.title}
              width={800}
              height={450}
              priority
            />
          </div>
        )}
        {post.video_url && (
          <video className="article-cover" src={post.video_url} controls preload="metadata">
            Your browser does not support the video element.
          </video>
        )}
        <p className="eyebrow">
          {post.published_at ? new Date(post.published_at).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" }) : "NOTES"}
        </p>
        <h1>{post.title}</h1>
        <p className="article-excerpt">{post.excerpt}</p>
        {post.tags?.length > 0 && (
          <ul className="tag-list" aria-label="Article tags">
            {post.tags.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
        )}
        <div className="article-body">{post.body}</div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumbs]).replace(/</g, "\\u003c") }}
        />
      </article>
    </main>
  );
}