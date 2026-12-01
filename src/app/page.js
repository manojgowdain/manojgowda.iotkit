import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Code2, Layers3, PenLine, Briefcase, Server, Database, Globe } from "lucide-react";
import { getPublishedPosts, getPublishedProjects } from "../lib/content";
import pageMetadata from "../lib/seo";
import { descriptions, keywords } from "../seo/index";

const highlights = [
  {
    number: "01",
    title: "Selected projects",
    description: "A home for useful things I've built and ideas I've brought to life.",
    href: "/projects",
    icon: Layers3,
  },
  {
    number: "02",
    title: "Notes & writing",
    description: "Practical notes, lessons learned, and thoughts worth sharing.",
    href: "/blog",
    icon: PenLine,
  },
  {
    number: "03",
    title: "The craft",
    description: "A little about the tools and principles behind the work.",
    href: "/contact",
    icon: Code2,
  },
];

const expertise = [
  {
    icon: Code2,
    title: "Full-Stack Development",
    description: "Building production web and mobile applications with React, Next.js, React Native, Node.js, and TypeScript—from API design through user experience.",
  },
  {
    icon: Server,
    title: "DevOps & Cloud",
    description: "Operating AWS infrastructure with Docker, GitHub Actions, NGINX, and Cloudflare, with a focus on reliable deployments and production support.",
  },
  {
    icon: Database,
    title: "Data & Backend",
    description: "Designing Node.js backends, REST and GraphQL APIs, and data systems with PostgreSQL, MongoDB, Redis, and LevelDB.",
  },
  {
    icon: Globe,
    title: "IoT & Real-Time Systems",
    description: "Connecting devices and applications with MQTT, SSE, and BLE—from wearable health metrics to production systems supporting 20,000+ devices.",
  },
];

const experience = [
  {
    role: "Team Lead",
    company: "Skoegle IOT Innovations",
    period: "Sep 2026 — Present",
    details: "Lead and mentor teams across 5+ projects, set engineering standards, and own architecture and delivery from planning through production support.",
  },
  {
    role: "Software Engineer",
    company: "Skoegle IOT Innovations",
    period: "Jan 2026 — Aug 2026",
    details: "Built REST and GraphQL APIs, MQTT data pipelines, and AWS/Docker infrastructure; supported 20,000+ IoT devices and created the open-source Toonkit toolkit.",
  },
  {
    role: "Junior Software Engineer",
    company: "Skoegle IOT Innovations",
    period: "Jan 2025 — Dec 2025",
    details: "Developed Node.js services and React Native Android apps with BLE connectivity and real-time health metrics.",
  },
  {
    role: "Junior Software Engineer",
    company: "TransFi India · Remote",
    period: "Jun 2024 — Dec 2024",
    details: "Built fintech and crypto products, rebuilt the Ramp platform, and delivered WalletExpress, an automation tool that saved more than 20 hours each week.",
  },
  {
    role: "Software Engineer Intern",
    company: "Delbo Digital",
    period: "Apr 2023 — Jan 2024",
    details: "Built and deployed MERN applications for e-commerce and internal operations, including REST APIs, authentication, RBAC, and Firebase integrations.",
  },
  {
    role: "Freelance Software Engineer",
    company: "Domico",
    period: "Freelance",
    details: "Set up and maintained AWS deployments and production servers.",
  },
];

const technologies = [
  "JavaScript", "TypeScript", "React", "Next.js", "React Native", "Node.js",
  "REST", "GraphQL", "MQTT", "SSE", "BLE", "PostgreSQL", "MongoDB", "Redis",
  "LevelDB", "AWS", "Docker", "GitHub Actions",
];

// Serve from the CDN cache (ISR) and pick up new projects/posts every 5 minutes.
export const revalidate = 300;

export async function generateMetadata() {
  // No `title` here: the root layout's title.template does not apply to a page in
  // the same segment, so "Home" rendered as a bare <title>Home</title>. Omitting it
  // falls back to the full site title ("Manoj Gowda — …").
  return pageMetadata({
    description: descriptions.homepage[0],
    path: "/",
    keywords: keywords.primary,
    section: "Technology",
  });
}

export default async function Home() {
  const [projectsResult, postsResult] = await Promise.all([getPublishedProjects(), getPublishedPosts()]);
  const projects = projectsResult.items;
  const posts = postsResult.items;
  const contentSetupRequired =
    projectsResult.setupRequired === "configuration" || postsResult.setupRequired === "configuration"
      ? "configuration"
      : projectsResult.setupRequired || postsResult.setupRequired;
  const recentContent = [
    ...projects.filter((project) => project.is_featured).slice(0, 2).map((item) => ({
      ...item,
      type: "project",
      href: `/projects/${item.slug}`,
      excerpt: item.summary,
    })),
    ...posts.slice(0, 2).map((item) => ({
      ...item,
      type: "post",
      href: `/blog/${item.slug}`,
      excerpt: item.excerpt,
    })),
  ].slice(0, 3);

  return (
    <main>
      <section className="hero section-wrap">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> A personal corner of the internet</p>
          <h1>Making the web a little more <span>thoughtful.</span></h1>
          <p className="hero-description">
            I&apos;m <strong>Manoj Gowda</strong>, a Team Lead & Software Engineer based in Bengaluru.
            I build full-stack web applications, design cloud infrastructure, and write about the craft.
            This is where I share the projects I&apos;m working on, the things I&apos;m learning, and ideas I hope are useful to someone else.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/projects">
              Explore my work <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="text-link" href="/contact">
              Get in touch <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="hero-art" aria-label="Abstract illustration of a creative workspace">
          <div className="art-orbit art-orbit-one" />
          <div className="art-orbit art-orbit-two" />
          <div className="art-sun" />
          <div className="art-card">
            <span className="art-card-label">A note to self</span>
            <span className="art-card-title">Stay curious.<br />Build with care.</span>
            <span className="art-card-rule" />
            <span className="art-card-footer">MANOJ GOWDA <ArrowDownRight size={15} /></span>
          </div>
          <span className="art-caption">Ideas, in progress <span>↗</span></span>
        </div>
        <a className="scroll-cue" href="#explore" aria-label="Scroll to explore">
          <span>SCROLL TO EXPLORE</span><ArrowDownRight size={15} aria-hidden="true" />
        </a>
      </section>

      <section className="intro-strip">
        <div className="section-wrap intro-inner">
          <p className="eyebrow">A little about this space</p>
          <p className="intro-statement">
            A living collection of <span>work, words, and what I&apos;m learning</span> along the way.
          </p>
        </div>
      </section>

      <section className="about-section section-wrap" id="about">
        <div className="about-heading">
          <p className="eyebrow"><span className="about-index">01</span> Who I am</p>
          <h2>
            <span>Software engineer.</span>
            <span>Team lead.</span>
            <span>Builder.</span>
          </h2>
        </div>
        <div className="about-grid">
          <div className="about-bio">
            <p className="about-bio-lead">
              I&apos;m a full-stack and IoT software engineer with 3+ years of experience building production
              systems across web, mobile, and health tech.
            </p>
            <p>
              At Skoegle, I lead teams and own architecture across 5+ projects, helping keep 20,000+ IoT devices
              reliable in production. My work spans Node.js and TypeScript backends, REST and GraphQL APIs,
              real-time MQTT, SSE, and BLE pipelines, and AWS/Docker infrastructure.
            </p>
            <p>
              I also build open-source tools, including Toonkit, a typed toolkit for compact data payloads in APIs
              and IoT systems.
            </p>
            <p>
              <strong>Core strengths</strong>
              Full-stack engineering, technical leadership, IoT and real-time systems, API design, cloud operations,
              and open-source development.
            </p>
          </div>
          <div className="about-experience">
            <h3>Experience</h3>
            <dl className="experience-list">
              {experience.map((exp, i) => (
                <div key={i} className="experience-item">
                  <dt>
                    <strong>{exp.role}</strong> <span className="exp-company">— {exp.company}</span>
                  </dt>
                  <dd className="exp-period">{exp.period}</dd>
                  <dd className="exp-details">{exp.details}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="expertise-section section-wrap" id="expertise">
        <div className="section-heading">
          <div>
            <p className="eyebrow">What I do</p>
            <h2>Areas of <span>expertise.</span></h2>
          </div>
        </div>
        <div className="expertise-grid">
          {expertise.map((item, i) => (
            <article className="expertise-card" key={i}>
              <span className="expertise-icon"><item.icon size={22} strokeWidth={1.7} aria-hidden="true" /></span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="tech-section section-wrap" id="technologies">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Tools of the trade</p>
            <h2>Technologies <span>I work with.</span></h2>
          </div>
        </div>
        <ul className="tech-tag-list" aria-label="Technologies">
          {technologies.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
      </section>

      {contentSetupRequired && (
        <div className="section-wrap setup-notice" role="status">
          {contentSetupRequired === "configuration"
            ? "Supabase rejected the configured API key. Check the publishable/anon key in .env.local and restart the site."
            : "Projects and writing will appear here after the Supabase content migration is applied."}
          <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">Open Supabase <ArrowUpRight size={13} aria-hidden="true" /></a>
        </div>
      )}

      <section className="explore-section section-wrap" id="explore">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Find your way around</p>
            <h2>A few things to explore.</h2>
          </div>
          <p className="section-heading-note">More is on the way. Start anywhere.</p>
        </div>
        <div className="highlight-grid">
          {highlights.map(({ number, title, description, href, icon: Icon }) => (
            <Link className="highlight-card" href={href} key={number}>
              <div className="highlight-top">
                <span className="highlight-number">{number}</span>
                <span className="highlight-icon"><Icon size={18} strokeWidth={1.7} aria-hidden="true" /></span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="card-link">Take a look <ArrowRight size={15} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
      </section>

      {recentContent.length > 0 && (
        <section className="recent-section section-wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Fresh from the desk</p>
              <h2>Recent work & words.</h2>
            </div>
            <Link className="text-link" href="/blog">Browse everything <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="content-grid">
            {recentContent.map((item) => (
              <Link className="content-card" href={item.href} key={`${item.type}-${item.id}`}>
                <span className="content-card-meta">{item.type === "project" ? "FEATURED PROJECT" : "WRITING"}</span>
                <h2>{item.title}</h2>
                <p>{item.excerpt}</p>
                <span className="content-card-link">Read more <ArrowRight size={15} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="home-contact">
        <div className="section-wrap contact-banner">
          <div>
            <p className="eyebrow">Have something in mind?</p>
            <h2>Good things start with a hello.</h2>
          </div>
          <Link className="button button-light" href="/contact">
            Let&apos;s talk <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <span className="banner-decoration" aria-hidden="true">✳</span>
        </div>
      </section>
    </main>
  );
}