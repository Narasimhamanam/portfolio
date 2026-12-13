import { useEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { animate } from "motion/mini";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { Prism } from "./Prism";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import {
  Home,
  Layers,
  Briefcase,
  Code2,
  UserRound,
  GraduationCap,
  Mail,
  ArrowUpRight,
  ArrowDown,
  Download,
  MapPin,
  Check,
  Copy,
  X,
  ArrowRight,
  Pause,
  Play,
} from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { config, projects, type Project } from "../config";
const preference = matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(update: () => void) {
  preference.addEventListener("change", update);
  return () => preference.removeEventListener("change", update);
}
function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => preference.matches);
}

const { developer, contact } = config;
const now = config.internships[0];
const sections = [
  ["Home", Home],
  ["Projects", Layers],
  ["About", UserRound],
  ["Experience", Briefcase],
  ["Skills", Code2],
  ["Education", GraduationCap],
  ["Contact", Mail],
] as const;
const filters = ["All", "Gen AI", "Machine learning", "Full stack"] as const;
function Social() {
  return (
    <>
      <a className="btn round" aria-label="GitHub" href={contact.github}>
        <FaGithub />
      </a>
      <a className="btn round" aria-label="LinkedIn" href={contact.linkedin}>
        <FaLinkedinIn />
      </a>
    </>
  );
}
function Resume() {
  return (
    <a className="btn" href={developer.resumeUrl} download>
      <Download />
      Download resume
    </a>
  );
}
function Links({ p }: { p: Project }) {
  return (
    <div className="links">
      {p.demo && (
        <a href={p.demo}>
          Live demo <ArrowUpRight />
        </a>
      )}
      <a href={contact.github + "/" + p.repo}>
        <FaGithub />
        Code
      </a>
    </div>
  );
}
function pointer(e: MouseEvent, click = false) {
  const t = e.target as Element;
  const button = t.closest<HTMLElement>(".btn, .filters button");
  const el = button || t.closest<HTMLElement>("article");
  if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el.getBoundingClientRect(),
    x = e.clientX - r.left,
    y = e.clientY - r.top;
  if (click && button) {
    const ripple = document.createElement("i");
    ripple.className = "ripple";
    ripple.style.left = x + "px";
    ripple.style.top = y + "px";
    button.append(ripple);
    setTimeout(() => ripple.remove(), 600);
  } else if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    el.style.setProperty("--x", x + "px");
    el.style.setProperty("--y", y + "px");
    if (button)
      button.style.translate =
        (x - r.width / 2) * 0.05 + "px " + (y - r.height / 2) * 0.11 + "px";
  }
}
export default function Portfolio({
  workFirst = false,
}: {
  workFirst?: boolean;
}) {
  const [active, setActive] = useState("home"),
    [filter, setFilter] = useState<(typeof filters)[number]>("All"),
    [selected, select] = useState<Project | null>(null),
    [copy, setCopy] = useState("Copy"),
    [paused, pause] = useState(false);
  const previous = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion(),
    dialog = useRef<HTMLDialogElement>(null),
    progress = useRef<HTMLDivElement>(null),
    timer = useRef<number>();
  useLayoutEffect(() => {
    const lens = document.querySelector<HTMLElement>(".lens");
    const current = lens?.parentElement;
    if (!current || !lens) return;
    if (previous.current && !reduced) {
      const dx = previous.current.offsetLeft - current.offsetLeft;
      const ratio = previous.current.offsetWidth / current.offsetWidth;
      const start =
        dx + (previous.current.offsetWidth - current.offsetWidth) / 2;
      const stretch = Math.min(1.6, 1 + Math.abs(dx) / 350);
      const animation = animate(
        lens,
        {
          transform: [
            "translateX(" + start + "px) scaleX(" + ratio + ")",
            "translateX(" + start * 0.42 + "px) scaleX(" + stretch + ")",
            "translateX(0px) scaleX(1)",
          ],
        },
        { duration: 0.42, ease: "easeOut" },
      );
      previous.current = current;
      return () => animation.stop();
    }
    previous.current = current;
  }, [active, reduced]);
  useEffect(() => {
    const lenis = reduced ? null : new Lenis({ autoRaf: true, duration: 0.95 });
    let target = "",
      timeout = 0;
    const spy = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (progress.current)
        progress.current.style.transform =
          "scaleX(" + Math.min(1, scrollY / Math.max(max, 1)) + ")";
      const id =
        scrollY >= max - 2
          ? "contact"
          : Array.from(document.querySelectorAll("section[id]"))
              .reverse()
              .find((s) => s.getBoundingClientRect().top <= innerHeight * 0.34)
              ?.id || "home";
      setActive(id);
      if (
        !target &&
        location.hash !== "#" + id &&
        (scrollY > 0 || location.hash)
      )
        history.replaceState(null, "", "#" + id);
    };
    function go(id: string, instant = false) {
      const el = document.getElementById(id);
      if (!el) return;
      target = id;
      clearTimeout(timeout);
      const done = () => {
        target = "";
        spy();
      };
      if (lenis && !instant) {
        lenis.scrollTo(id === "home" ? 0 : el, {
          offset: id === "home" ? 0 : -90,
          onComplete: done,
        });
        timeout = window.setTimeout(done, 1350);
      } else {
        lenis?.scrollTo(id === "home" ? 0 : el, {
          immediate: true,
          offset: id === "home" ? 0 : -90,
        });
        if (!lenis) scrollTo(0, id === "home" ? 0 : el.offsetTop - 90);
        done();
      }
    }
    function restore() {
      go(location.hash.slice(1) || (workFirst ? "projects" : "home"), true);
    }
    function navigate(e: globalThis.MouseEvent) {
      const a = (e.target as Element).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (a.hash !== location.hash) history.pushState(null, "", a.hash);
      document.getElementById(a.hash.slice(1))?.focus({ preventScroll: true });
      go(a.hash.slice(1));
    }
    function visibility() {
      document.body.classList.toggle("hidden", document.hidden);
    }
    history.scrollRestoration = "manual";
    const frame = requestAnimationFrame(restore);
    window.addEventListener("scroll", spy);
    window.addEventListener("popstate", restore);
    document.addEventListener("click", navigate);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      lenis?.destroy();
      window.removeEventListener("scroll", spy);
      window.removeEventListener("popstate", restore);
      document.removeEventListener("click", navigate);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [workFirst, reduced]);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopy("Copied");
    } catch {
      setCopy("Select email to copy");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopy("Copy"), 2500);
  }
  function details(p: Project | null) {
    const change = () => {
      if (!p) dialog.current?.close();
      flushSync(() => select(p));
      if (p) {
        dialog.current?.showModal();
        if (dialog.current) dialog.current.scrollTop = 0;
      }
    };
    if (!reduced && document.startViewTransition)
      document.startViewTransition(change).ready.catch((err: unknown) => {
        // Escape may supersede the opening transition before the first paint.
        if (!(err instanceof DOMException && err.name === "AbortError"))
          throw err;
      });
    else change();
  }
  return (
    <div
      className={paused ? "paused" : ""}
      onMouseMove={(e) => pointer(e)}
      onClickCapture={(e) => pointer(e, true)}
      onMouseOut={(e) => {
        const b = (e.target as Element).closest<HTMLElement>(
          ".btn,.filters button",
        );
        if (b) b.style.translate = "";
      }}
    >
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <div className="sky" aria-hidden="true" />
      <div className="progress" ref={progress} />
      <header>
        <a
          className="logo"
          href="#home"
          aria-label={developer.fullName + " home"}
        >
          {developer.monogram}
          <span>Refraction</span>
        </a>
        <nav className="glass" aria-label="Sections">
          {sections.map(([name, Icon]) => {
            const id = name.toLowerCase(),
              current = id === active;
            return (
              <a
                key={id}
                href={"#" + id}
                aria-label={name}
                aria-current={current ? "location" : undefined}
              >
                {current && <i className="lens" />}
                <Icon />
                <span>{name}</span>
              </a>
            );
          })}
        </nav>
        <div className="utilities">
          <Social />
          {!reduced && (
            <button
              className="btn round"
              title={paused ? "Resume aurora" : "Pause aurora"}
              aria-label="Pause aurora"
              aria-pressed={paused}
              onClick={() => pause(!paused)}
            >
              {paused ? <Play /> : <Pause />}
            </button>
          )}
        </div>
      </header>
      <main>
        <section tabIndex={-1} id="home">
          <div className="intro">
            <div className="badge">
              <i />
              <span>
                {now.role} at {now.company}
              </span>
            </div>
            <h1>
              {developer.name} <br />
              <span>
                {developer.fullName.slice(developer.name.length).trim()}
              </span>
              <em>.</em>
            </h1>
            <strong>{developer.title}</strong>
            <p>
              I build full-stack applications and AI tools for research,
              document search and everyday work.
            </p>
            <div className="actions">
              <a className="btn primary" href="#projects">
                View projects <ArrowDown />
              </a>
              <Resume />
            </div>
          </div>
          <Prism still={!!reduced || paused || !!selected} />
          <div className="coordinates">
            <span>
              <MapPin />
              {developer.location}
            </span>
            <a href="#projects">
              Scroll to explore <ArrowDown />
            </a>
          </div>
        </section>
        <section tabIndex={-1} id="projects">
          <div className="row">
            <div>
              <small>01 / Work</small>
              <h2>Selected projects</h2>
            </div>
            <div className="filters">
              {filters.map((f) => (
                <button
                  key={f}
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="grid">
            {projects
              .filter((p) => filter === "All" || p.categories.includes(filter))
              .map((p) => (
                <article
                  className={
                    "glass " + (projects.indexOf(p) < 2 ? "feature" : "")
                  }
                  key={p.repo}
                  onClick={(e) => {
                    if (!(e.target as Element).closest("a")) {
                      e.currentTarget
                        .querySelector("button")
                        ?.focus({ preventScroll: true });
                      details(p);
                    }
                  }}
                >
                  <img
                    loading="lazy"
                    src={"/projects/" + p.image + ".webp"}
                    alt={p.title + " interface"}
                    style={{
                      viewTransitionName: selected === p ? "none" : p.image,
                    }}
                  />
                  <div className="body">
                    <small>{p.categories.join(" / ")}</small>
                    <h3>
                      <button
                        aria-haspopup="dialog"
                        aria-label={"Explore " + p.title}
                      >
                        {p.title}
                        <ArrowUpRight />
                      </button>
                    </h3>
                    <p>{p.problem}</p>
                    {p.caveat && <p className="notice">{p.caveat}</p>}
                    <ul>
                      {p.features.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                    <div className="chips">
                      {p.stack.map((s) => (
                        <span key={s}>{s}</span>
                      ))}
                    </div>
                    <Links p={p} />
                  </div>
                </article>
              ))}
          </div>
        </section>
        <section tabIndex={-1} id="about">
          <div className="portrait glass">
            <img src="/portrait.webp" loading="lazy" alt={developer.fullName} />
          </div>
          <div>
            <small>02 / About me</small>
            <h2>{developer.headline}</h2>
            <p>{config.about.description}</p>
            <h3>Interests</h3>
            <ul>
              {config.about.interests.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
        <section tabIndex={-1} id="experience">
          <small>03 / Timeline</small>
          <h2>Experience</h2>
          {config.internships.map((job) => (
            <div className="job" key={job.company}>
              <small>{job.period}</small>
              <div>
                <h3>{job.role}</h3>
                <b>{job.company}</b>
                <p>{job.description}</p>
              </div>
            </div>
          ))}
        </section>
        <section tabIndex={-1} id="skills">
          <small>04 / Toolkit</small>
          <h2>Skills</h2>
          {Object.entries(config.skills).map(([group, list]) => (
            <div key={group} className="skill">
              <h3>{group}</h3>
              <div className="chips">
                {list.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </div>
          ))}
        </section>
        <section tabIndex={-1} id="education">
          <small>05 / Studies</small>
          <h2>Education</h2>
          <div className="schools">
            {config.education.map((e) => (
              <div className="glass" key={e.degree}>
                <small>{e.period}</small>
                <h3>{e.degree}</h3>
                <p>{e.institution}</p>
                <b>{e.grade}</b>
                <p>{e.details}</p>
              </div>
            ))}
          </div>
          <h3>Certifications</h3>
          {config.certifications.map((c) => (
            <div className="skill" key={c.title}>
              {c.title}
              <b>{c.issuer}</b>
            </div>
          ))}
        </section>
        <section tabIndex={-1} id="contact">
          <small>06 / Contact</small>
          <h2>Get in touch</h2>
          <div className="actions">
            <a href={"mailto:" + contact.email}>{contact.email}</a>
            <button className="btn" aria-live="polite" onClick={copyEmail}>
              <span className="copy-icon" key={copy}>
                {copy === "Copied" ? <Check /> : <Copy />}
              </span>
              {copy}
            </button>
          </div>
          <div className="actions">
            <Social />
            <Resume />
            <a href="#home">Back to top ↑</a>
          </div>
        </section>
      </main>
      <dialog
        data-lenis-prevent
        ref={dialog}
        aria-labelledby="detail"
        onCancel={(e) => {
          e.preventDefault();
          details(null);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) details(null);
        }}
      >
        {selected && (
          <div className="body">
            <button
              className="btn round close"
              aria-label="Close project"
              onClick={() => details(null)}
            >
              <X />
            </button>
            <h2 id="detail">{selected.title}</h2>
            <img
              style={{ viewTransitionName: selected.image }}
              src={"/projects/" + selected.image + ".webp"}
              alt={selected.title + " interface"}
            />
            <h3>Problem</h3>
            <p>{selected.problem}</p>
            <h3>Approach</h3>
            <p>{selected.approach}</p>
            <h3>Features</h3>
            <ul>
              {selected.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <h3>Architecture</h3>
            <div className="flow">
              {selected.flow.map((step, i) => (
                <span key={step}>
                  {i > 0 && <ArrowRight />}
                  {step}
                </span>
              ))}
            </div>
            <h3>What I built</h3>
            <p>{selected.built}</p>
            <Links p={selected} />
          </div>
        )}
      </dialog>
    </div>
  );
}
