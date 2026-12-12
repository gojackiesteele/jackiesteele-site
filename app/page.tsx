import Image from "next/image";
import LakeScene from "@/components/LakeScene";
import { photos } from "@/components/photos";

const EMAIL = "gojackiesteele@gmail.com";

const focus = [
  { label: "GenAI and agentic automation", dark: true },
  { label: "Product discovery to delivery", dark: false },
  { label: "Analytics and decision science", dark: false },
  { label: "Teaching teams to own their AI", dark: true },
  { label: "Cycling", dark: false },
  { label: "Coffee roasting", dark: true },
  { label: "Dog mom", dark: false },
  { label: "Loons and northern lakes", dark: true },
];

const jobs = [
  {
    when: "2026 to now",
    role: "AI Solutions Engineer · Stitch Fix",
    desc: "Partner with business teams to find where GenAI and agentic automation can solve real operational problems, build the solutions with them, and coach them to run it on their own.",
    tags: ["GenAI", "Agentic automation", "Enablement"],
  },
  {
    when: "2025 to 2026",
    role: "Business Intelligence Analyst · Stitch Fix",
    desc: "Shipped self-serve reporting and AI-enabled insights for Merchandising, including quarterly Request Note Trends built with NLP and LLM workflows, and automations that gave planners back 3+ weeks a year.",
    tags: ["NLP", "Looker", "Python"],
  },
  {
    when: "2024 to 2025",
    role: "Executive Program and Performance Analyst · State of New Mexico",
    desc: "Built Python pipelines that replaced manual reporting for an executive team, saving hundreds of hours a year, and analysis that improved benefits for state employees.",
    tags: ["Python", "Data pipelines", "Policy analysis"],
  },
  {
    when: "2019 to 2024",
    role: "Technical Product Manager, Retail IT · Levi Strauss & Co.",
    desc: "Owned the roadmap for store-associate tools and omnichannel features, and grew app usage 20% with better KPIs and funnels. Finished a 500-hour machine learning bootcamp along the way.",
    tags: ["Product management", "Omnichannel", "Machine learning"],
  },
  {
    when: "2011 to 2019",
    role: "Senior Technical Product Owner · Ameriprise Financial",
    desc: "Eight years from customer service to process engineering to product ownership, including a fix to a routing defect that avoided hundreds of thousands of dollars a year in fines.",
    tags: ["Product ownership", "Agile", "Process engineering"],
  },
];

export default function Home() {
  return (
    <div className="page">
      <nav className="nav wrap">
        <a href="#top" className="brand">
          <span className="brand-dot" />
          jackie steele
        </a>
        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#work">Work</a>
          <a href="#gallery">Gallery</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>

      <header id="top" className="hero wrap">
        <div className="hero-text">
          <h1>Hi, I&apos;m Jackie.</h1>
          <p>
            AI Solutions Engineer in Minneapolis. I help teams put GenAI and agentic automation to
            work, ride long miles, and keep one ear out for loons.
          </p>
          <a href="#contact" className="button">
            Say hello
          </a>
        </div>
        <LakeScene />
      </header>

      <section id="about" className="band band-light">
        <div className="wrap about">
          <div className="headshot">
            <Image
              src="/photos/headshot-2.jpg"
              alt="Jackie Steele"
              fill
              sizes="300px"
              style={{ objectFit: "cover", objectPosition: "50% 14%" }}
            />
          </div>
          <div className="about-text">
            <h2>About me</h2>
            <p>
              I&apos;ve spent more than a decade where people and systems meet: from the service
              floor at Ameriprise, to product roles at Levi Strauss &amp; Co., to public-sector
              analytics in New Mexico, and now enterprise AI at Stitch Fix. I love finding the
              manual, judgment-heavy work that sits between systems, automating it with the people
              who do it, and teaching them to run what we ship. Off the clock, you&apos;ll find me
              riding bikes with <a href="https://briansteele.dev/">my favorite person</a>,{" "}
              <a href="https://shop.sisyphuscoffee.com/">roasting and drinking coffee</a>, at a
              women-in-data meetup, or with my dogs.
            </p>
            <div className="pills">
              {focus.map((f) => (
                <span key={f.label} className={f.dark ? "pill pill-dark" : "pill"}>
                  {f.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="work" className="wrap work">
        <h2>Work</h2>
        {jobs.map((j) => (
          <div key={j.role} className="job">
            <div className="job-when">{j.when}</div>
            <div className="job-body">
              <h3>{j.role}</h3>
              <p>{j.desc}</p>
              <div className="tags">
                {j.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      <section id="gallery" className="band band-mauve">
        <div className="wrap gallery">
          <h2>Gallery</h2>
          <p>Rides, lakes and life outside of work.</p>
          <div className="grid">
            {photos.map((p) => (
              <div key={p.src} className="tile">
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 1000px) 190px, 33vw"
                  style={{ objectFit: "cover", objectPosition: p.position }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer id="contact" className="wrap contact">
        <h2>Let&apos;s talk</h2>
        <p>Coffee, rides, or a project you&apos;re dreaming up.</p>
        <div className="contact-links">
          <a href={`mailto:${EMAIL}`} className="button">
            {EMAIL}
          </a>
          <a href="https://github.com/gojackiesteele" className="button">
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/jackiepsteele/" className="button">
            LinkedIn
          </a>
        </div>
        <p className="fine">jackiesteele.dev · Minneapolis, MN</p>
      </footer>
    </div>
  );
}
