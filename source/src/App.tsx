import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollState, pointerState } from './state';

gsap.registerPlugin(ScrollTrigger);

const Scene = lazy(() => import('./Scene'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

/* plain SVG fallback when WebGL is missing */
function Fallback() {
  return (
    <div className="scene fallback" aria-hidden="true">
      <svg viewBox="0 0 400 300" width="min(72vw,520px)">
        <rect x="70" y="40" width="260" height="160" rx="10" fill="#15181e" stroke="#C5B47E" strokeWidth="2" />
        <rect x="86" y="58" width="150" height="12" rx="3" fill="#C5B47E" opacity=".8" />
        <rect x="86" y="80" width="210" height="10" rx="3" fill="#2a2e37" />
        <rect x="86" y="98" width="170" height="10" rx="3" fill="#2a2e37" />
        <rect x="86" y="116" width="196" height="10" rx="3" fill="#2a2e37" />
        <rect x="40" y="200" width="320" height="40" rx="8" fill="#1b1e25" stroke="#2a2e37" />
        <rect x="170" y="212" width="60" height="16" rx="4" fill="#2a2e37" />
      </svg>
    </div>
  );
}

const PROJECTS = [
  { n: '02', name: 'ElectraMan', meta: 'Ecommerce · 2025', href: 'https://abdul-ahad07.github.io/electraman.pk/' },
  { n: '03', name: 'Mashriq by Ahmad', meta: 'Websites · 2025', href: 'https://abdul-ahad07.github.io/mashriqbyahmad/index.html' },
  { n: '04', name: 'GenomeLab', meta: 'Tools · 2025', href: 'https://abdul-ahad07.github.io/genomelab.pk/' },
];

const SKILLS = [
  { name: 'Web Development', meta: 'HTML · CSS · JavaScript · Firebase' },
  { name: 'App Development', meta: 'Android Studio · Capacitor · Node.js' },
  { name: 'AI Agents', meta: 'Gemini · Automation · AI tools' },
  { name: 'UI / UX Design', meta: 'Figma · Canva · Responsive UI' },
];

export default function App() {
  const [webgl] = useState(hasWebGL);
  const barRef = useRef<HTMLElement>(null);

  /* visit counter (pure JS, localStorage) — counts every visit, highlights 2nd+ */
  const [visits, setVisits] = useState(0);
  useEffect(() => {
    try {
      const key = 'office_visits';
      const n = parseInt(localStorage.getItem(key) || '0', 10) + 1;
      localStorage.setItem(key, String(n));
      setVisits(n);
    } catch {
      /* storage blocked — ignore */
    }
  }, []);

  /* scroll progress bar */
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const [reduce] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /* scroll story: ScrollTrigger scrub -> scrollState.p */
  useEffect(() => {
    if (reduce) {
      scrollState.p = 0;
      return;
    }
    const st = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
      onUpdate: (self) => {
        scrollState.p = self.progress;
      },
    });
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    const id = window.setTimeout(refresh, 400);
    return () => {
      st.kill();
      window.removeEventListener('load', refresh);
      window.clearTimeout(id);
    };
  }, [reduce]);

  /* pointer -> 3D lean */
  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      pointerState.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerState.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce]);

  return (
    <>
      {webgl ? (
        <Suspense fallback={<Fallback />}>
          <Scene />
        </Suspense>
      ) : (
        <Fallback />
      )}

      <div className="progress" aria-hidden="true">
        <i ref={barRef} />
      </div>

      <header className="nav">
        <a className="brand" href="#top">ABDUL AHAD</a>
        <nav>
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
        {visits > 0 && (
          <span className={'visit-badge' + (visits >= 2 ? ' back' : '')} title="Your visits on this device">
            {visits >= 2 ? 'WELCOME BACK · VISIT ' + String(visits).padStart(2, '0') : 'VISIT 01'}
          </span>
        )}
      </header>

      <main id="top">
        {/* 0% — hero */}
        <section className="panel hero">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <p className="eyebrow">BAHAWALPUR, PAKISTAN</p>
            <h1>
              ABDUL
              <br />
              AHAD
            </h1>
            <p className="lead">
              Developer &amp; Designer — I build websites, Android apps and AI tools, end to end.
            </p>
            <div className="row">
              <a className="btn primary" href="#work">See my work ↓</a>
            </div>
          </motion.div>
        </section>

        {/* 25% — work */}
        <section className="panel" id="work">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow">01 — WORK</p>
            <h2>Work that speaks.</h2>

            <a
              className="featured"
              href="https://abdul-ahad07.github.io/"
              target="_blank"
              rel="noopener"
            >
              <span className="featured-badge">NEW</span>
              <span className="featured-kicker"><i>01</i> FLAGSHIP PROJECT</span>
              <strong>MILI AI</strong>
              <span className="featured-desc">
                My AI assistant app for Android &amp; Windows — try it live on my site.
              </span>
              <span className="featured-cta">
                Open MILI AI <b>↗</b>
              </span>
            </a>

            <ul className="list">
              {PROJECTS.map((p) => (
                <li key={p.name}>
                  <a href={p.href} target="_blank" rel="noopener">
                    <span className="num">{p.n}</span>
                    <span className="name">{p.name}</span>
                    <em>{p.meta}</em>
                    <b>↗</b>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </section>

        {/* 50% — exploded view */}
        <section className="panel" id="parts">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow">02 — WHAT I DO</p>
            <h2>Three parts. One builder.</h2>
            <div className="parts">
              <div className="part">
                <span>SCREEN</span>
                <b>Websites</b>
                <p>Fast, responsive front-ends with clean structure.</p>
              </div>
              <div className="part">
                <span>KEYBOARD</span>
                <b>Android apps</b>
                <p>Built end to end — from idea to a working APK.</p>
              </div>
              <div className="part">
                <span>CHIP</span>
                <b>AI tools</b>
                <p>AI agents and automations for real business work.</p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 75% — skills */}
        <section className="panel" id="skills">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow">03 — SKILLS</p>
            <h2>More than code.</h2>
            <ul className="list">
              {SKILLS.map((s) => (
                <li key={s.name} className="static">
                  <span className="name">{s.name}</span>
                  <em>{s.meta}</em>
                </li>
              ))}
            </ul>
          </motion.div>
        </section>

        {/* 100% — contact */}
        <section className="panel" id="contact">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow">04 — CONTACT</p>
            <h2>Let&apos;s build something meaningful.</h2>
            <div className="row">
              <a className="btn primary" href="https://wa.me/923144005234" target="_blank" rel="noopener">
                WhatsApp me ↗
              </a>
              <a className="btn" href="mailto:abdulahad6217647@gmail.com">
                Email ↗
              </a>
            </div>
          </motion.div>
        </section>

        <footer className="footer">
          <span>© 2026 Abdul Ahad</span>
          <span className="links">
            <a href="mailto:abdulahad6217647@gmail.com">Email</a>
            <a href="https://wa.me/923144005234" target="_blank" rel="noopener">WhatsApp</a>
          </span>
        </footer>
      </main>
    </>
  );
}
