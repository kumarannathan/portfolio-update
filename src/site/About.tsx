import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import FadeContent from '../components/reactbits/FadeContent';
import { EXPERIENCE } from './data/experience';
import { ALL_WORK, WorkItem } from './data/work';
import { PROJECT_PAGES } from './data/projectPages';
import { SOCIAL } from './socials';
import yoggerLogo from '../assets/yogger-logo.png';
import toshiLogo from '../assets/toshi-logo.svg';
import countertopLogo from '../assets/countertop-logo.png';
import lumenLogo from '../assets/lumen-logo.png';
import miloLogo from '../assets/milo-logo.png';
import antiLogo from '../assets/anti-logo.png';
import './About.css';

/** Product marks shown beside a project name. */
const LOGOS: Record<string, string> = {
  toshi: toshiLogo,
  countertop: countertopLogo,
  lumen: lumenLogo,
  anti: antiLogo,
  'milo-mission-control': miloLogo
};

function logoFor(item: WorkItem): string | undefined {
  return LOGOS[item.id] ?? (item.kind === 'production' ? yoggerLogo : undefined);
}

/** The Yogger work, in the order it's worth reading. */
const WORK_IDS = [
  'yogger-web-redesign',
  'yogger-crm',
  'home-exercise-builder',
  'saml-sso',
  'rag-gemini'
];

/** Built for myself, on my own time. Shown as favorites, and again in the list. */
const FAVORITE_IDS = ['anti', 'milo-mission-control', 'lumen', 'countertop'];

const byIds = (ids: string[]) =>
  ids.map((id) => ALL_WORK.find((w) => w.id === id)).filter((w): w is WorkItem => Boolean(w));

const FAVORITES = byIds(FAVORITE_IDS);
/** One short line each; the full blurb is on the product page. */
const FAVORITE_LINES: Record<string, string> = {
  anti: 'a calm little browser',
  'milo-mission-control': 'agents that do outbound',
  lumen: 'a light meter for film',
  countertop: 'downloads, put away'
};
/** Platform marks for the card footer. */
type Platform = 'macos' | 'ios' | 'web';
const PLATFORM_LABEL: Record<Platform, string> = { macos: 'macOS', ios: 'iOS', web: 'Web' };
const PlatformIcon: React.FC<{ p: Platform }> = ({ p }) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {p === 'macos' && (
      <>
        <rect x="4" y="5" width="16" height="11" rx="1.5" />
        <path d="M2 19h20" />
      </>
    )}
    {p === 'ios' && (
      <>
        <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
        <path d="M11 18.5h2" />
      </>
    )}
    {p === 'web' && (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
      </>
    )}
  </svg>
);

/** Where each one runs. `soon` marks a platform that isn't out yet. */
const FAVORITE_PLATFORMS: Record<string, { p: Platform; soon?: boolean }[]> = {
  anti: [{ p: 'macos' }],
  'milo-mission-control': [{ p: 'web' }, { p: 'macos', soon: true }],
  lumen: [{ p: 'ios' }],
  countertop: [{ p: 'macos' }]
};
const WORK = byIds([...FAVORITE_IDS, ...WORK_IDS]);

/** A name on the left, a year or a link on the right, a dashed rule between. */
const GitHubMark: React.FC = () => (
  <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

const LeaderRow: React.FC<{
  logo?: string;
  name: React.ReactNode;
  note: React.ReactNode;
  github?: string;
}> = ({ logo, name, note, github }) => (
  <li className="lrow">
    {logo && <img className="lrow__logo" src={logo} alt="" aria-hidden />}
    <span className="lrow__name">{name}</span>
    {github && (
      <a className="lrow__gh" href={github} target="_blank" rel="noreferrer" aria-label="Source on GitHub" title="Source on GitHub">
        <GitHubMark />
      </a>
    )}
    <span className="lrow__rule" aria-hidden />
    <span className="lrow__note">{note}</span>
  </li>
);

const Section: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <section className="band">
    <h2 className="band__label">{label}</h2>
    {children}
  </section>
);

const base = (process.env.PUBLIC_URL || '').replace(/\/$/, '');

/** Where the project name goes: its site when it has one, otherwise the repo. */
function linkFor(item: WorkItem): { href: string; label: string } | null {
  const live = item.detail.links.find((l) => /live|site/i.test(l.label));
  const repo = item.detail.links.find((l) => /github/i.test(l.label));
  if (live) return { href: live.href.startsWith('/') ? `${base}${live.href}` : live.href, label: 'live' };
  if (repo) return { href: repo.href, label: 'github' };
  return null;
}

const About: React.FC = () => {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="page">
      <FadeContent duration={700} threshold={0}>
        <header className="intro">
          <img className="intro__avatar" src={`${process.env.PUBLIC_URL || ''}/me.jpg`} alt="Kumaran Nathan" />
          <h1 className="intro__head">
            Software engineer, product builder &amp; occasional aquascaper.
          </h1>
          <p className="intro__body">
            hey! i'm kumaran. i graduated from the university of michigan in 2025, where i studied computer science. i
            build across the stack — web, mobile and the parts in between — and i like taking something from an idea to
            a thing people actually use.
          </p>
          <p className="intro__body">
            right now i'm at <strong>Yogger</strong>, where i've shipped the coach web app redesign, the internal crm,
            the home exercise builder and the android assessment engine. before that i led UI/UX at{' '}
            <strong>WolverineSoft</strong>. the thing i keep coming back to is how software can feel more human,
            tactile and alive.
          </p>
          <p className="intro__body">
            when i'm not building, i'm usually playing <strong>Valorant</strong>, hiking, taking{' '}
            <Link to="/photos">
              <span className="uline">photos</span>
            </Link>
            , or setting up fish tanks.
          </p>
        </header>
        <div className="intro__social">
          {SOCIAL.map((x) => (
            <a
              key={x.label}
              href={x.href}
              target={x.href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noreferrer"
              aria-label={x.label}
              title={x.label}
            >
              {x.icon}
            </a>
          ))}
        </div>
      </FadeContent>

      <Section label="work experience">
        <ul className="lrows">
          {EXPERIENCE.map((x) => (
            <LeaderRow
              key={x.company + x.role}
              logo={x.logo}
              name={
                x.companyUrl ? (
                  <a href={x.companyUrl} target="_blank" rel="noreferrer">
                    <span className="uline">{x.company}</span>
                  </a>
                ) : (
                  x.company
                )
              }
              note={x.period}
            />
          ))}
        </ul>
      </Section>

      <Section label="favorites">
        <ul className="favs">
          {FAVORITES.map((item) => {
            const link = linkFor(item);
            return (
              <li key={item.id} className="fav">
                <a className="fav__main" href={link?.href ?? '#'} target="_blank" rel="noreferrer">
                  <img className="fav__icon" src={logoFor(item)} alt="" aria-hidden />
                  <span className="fav__text">
                    <span className="fav__name">{item.title}</span>
                    <span className="fav__blurb">{FAVORITE_LINES[item.id] ?? item.blurb}</span>
                  </span>
                  {FAVORITE_PLATFORMS[item.id] && (
                    <span className="fav__foot">
                      {FAVORITE_PLATFORMS[item.id].map(({ p, soon }) => {
                        const label = `${PLATFORM_LABEL[p]}${soon ? ' (coming soon)' : ''}`;
                        return (
                          <span key={p} className={`fav__plat${soon ? ' fav__plat--soon' : ''}`} title={label} aria-label={label} role="img">
                            <PlatformIcon p={p} />
                          </span>
                        );
                      })}
                    </span>
                  )}
                </a>
                {item.github && (
                  <a className="fav__gh" href={item.github} target="_blank" rel="noreferrer" aria-label={`${item.title} source on GitHub`} title="Source on GitHub">
                    <GitHubMark />
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </Section>

      <Section label="work">
        <ul className="lrows">
          {WORK.map((item) => {
            const link = item.kind === 'project' ? linkFor(item) : null;
            const name = link ? (
              <a href={link.href} target="_blank" rel="noreferrer">
                <span className="uline">{item.title}</span>
              </a>
            ) : PROJECT_PAGES[item.id] ? (
              <Link to={`/work/${item.id}`}>
                <span className="uline">{item.title}</span>
              </Link>
            ) : (
              item.title
            );
            return <LeaderRow key={item.id} logo={logoFor(item)} github={link?.label === 'live' ? item.github : undefined} name={name} note={item.year} />;
          })}
        </ul>
      </Section>

      <footer className="page__foot">detroit, michigan</footer>
    </div>
  );
};

export default About;
