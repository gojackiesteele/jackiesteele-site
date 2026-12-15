import Image from "next/image";
import Home from "@/components/Home";
import Gallery from "@/components/Gallery";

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
    desc: "Partner with business teams to find where agentic automation can solve real operational problems, build the solutions with them, and coach them to run it on their own.",
    tags: ["Agentic automation", "Enablement"],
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

export default function Page() {
  const about = (
    <div className="about">
      <div className="headshot">
        <Image
          src="/photos/headshot-2.jpg"
          alt="Jackie Steele"
          fill
          sizes="240px"
          style={{ objectFit: "cover", objectPosition: "50% 14%" }}
        />
      </div>
      <div className="about-text">
        <h2>About me</h2>
        <p>
          I&apos;ve spent more than a decade where people and systems meet: from the service floor
          at Ameriprise, to product roles at Levi Strauss &amp; Co., to public-sector analytics in
          New Mexico, and now enterprise AI at Stitch Fix. I love finding the manual,
          judgment-heavy work that sits between systems, automating it with the people who do it,
          and teaching them to run what we ship. Off the clock, you&apos;ll find me riding bikes
          with <a href="https://briansteele.dev/">my favorite person</a>,{" "}
          <a href="https://shop.sisyphuscoffee.com/">roasting and drinking coffee</a>, at a
          women-in-data meetup, or with my dogs. And the loon call
          on the home screen? That&apos;s really me: I&apos;m a Minnesota state champion loon
          caller.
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
  );

  const work = (
    <div className="work">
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
    </div>
  );

  const gallery = (
    <div className="gallery">
      <h2>Gallery</h2>
      <p>Rides, lakes and life outside of work.</p>
      <Gallery />
    </div>
  );

  const contact = (
    <div className="contact">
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
    </div>
  );

  return <Home sections={{ about, work, gallery, contact }} />;
}
