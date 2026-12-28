import { getTrace, loadTimes } from './live';
import { applyTheme } from './theme';

export interface TerminalData {
  lang: 'en' | 'fr';
  email: string;
  linkedin: string;
  github: string;
  commit: string;
  role: string;
  lead: string;
  projects: { slug: string; title: string; summary: string; url: string }[];
  skills: string[][];
  certs: string[][];
  homelab: string[][];
}

type Part = string | { t: string; c?: string; href?: string };
type Line = Part | Part[];

const text = {
  en: {
    help: 'Commands',
    desc: {
      trace: 'how this page reached you', projects: 'list projects',
      open: 'open a project', skills: 'what I work with', homelab: 'the machines at home', 'ansible-run': 'what a dry run looks like', certs: 'certifications', whoami: 'who this is',
      contact: 'how to reach me', theme: 'light, dark or system', fr: 'version française', clear: 'empty the screen',
    },
    you: 'you', edge: 'edge', origin: 'build', page: 'page',
    yourBrowser: 'your browser', edgeText: 'Cloudflare', noEdge: 'served without Cloudflare (local build)',
    built: 'static files built from commit', first: 'first byte', ready: 'ready', sent: 'transferred',
    notFound: 'command not found. Try help.', noProject: 'no such project. Try projects.',
    usage: 'usage', opening: 'opening', sample: 'Sample of a dry run. Nothing is running.',
    sudo: 'Nice try. This incident will be reported.', rm: 'Backups exist. Permission denied anyway.', exit: 'There is no escape. Try clear.',
  },
  fr: {
    help: 'Commandes',
    desc: {
      trace: 'le trajet de cette page', projects: 'liste des projets',
      open: 'ouvrir un projet', skills: 'mes outils', homelab: 'les machines à la maison', 'ansible-run': 'à quoi ressemble un essai à blanc', certs: 'certifications', whoami: 'qui je suis',
      contact: 'me joindre', theme: 'light, dark ou system', en: 'English version', clear: "vider l'écran",
    },
    you: 'vous', edge: 'edge', origin: 'build', page: 'page',
    yourBrowser: 'votre navigateur', edgeText: 'Cloudflare', noEdge: 'servi sans Cloudflare (build local)',
    built: 'fichiers statiques issus du commit', first: 'premier octet', ready: 'prête', sent: 'transférés',
    notFound: 'commande introuvable. Essayez help.', noProject: 'projet introuvable. Essayez projects.',
    usage: 'usage', opening: 'ouverture de', sample: 'Exemple d’essai à blanc. Rien ne s’exécute.',
    sudo: 'Bien essayé. Cet incident sera signalé.', rm: 'Il y a des sauvegardes. Permission refusée quand même.', exit: 'Pas de sortie possible. Essayez clear.',
  },
} as const;

// The edge locations most likely to serve my visitors. Others show their airport code.
const cities: Record<string, string> = {
  CMN: 'Casablanca', RBA: 'Rabat', MAD: 'Madrid', BCN: 'Barcelona', LIS: 'Lisbon', CDG: 'Paris', MRS: 'Marseille',
  LHR: 'London', MAN: 'Manchester', DUB: 'Dublin', FRA: 'Frankfurt', AMS: 'Amsterdam', BRU: 'Brussels', ZRH: 'Zurich',
  GVA: 'Geneva', MXP: 'Milan', ARN: 'Stockholm', WAW: 'Warsaw', DXB: 'Dubai', IAD: 'Washington', EWR: 'Newark',
  ORD: 'Chicago', SJC: 'San Jose', LAX: 'Los Angeles', YUL: 'Montreal', YYZ: 'Toronto', SIN: 'Singapore',
};

export function startTerminal(root: HTMLElement, data: TerminalData) {
  const x = text[data.lang];
  const log = root.querySelector<HTMLElement>('[data-log]')!;
  const screen = root.querySelector<HTMLElement>('[data-screen]')!;
  const form = root.querySelector('form')!;
  const input = root.querySelector('input')!;
  const past: string[] = [];
  let cursor = 0;

  // Everything is written with textContent, so typed input can never become markup.
  const print = (line: Line, parent: HTMLElement = log) => {
    const p = document.createElement('p');
    for (const part of Array.isArray(line) ? line : [line]) {
      if (typeof part === 'string') { p.append(part); continue; }
      const el = document.createElement(part.href ? 'a' : 'span');
      el.textContent = part.t;
      if (part.c) el.className = part.c;
      if (part.href) (el as HTMLAnchorElement).href = part.href;
      p.append(el);
    }
    parent.append(p);
    screen.scrollTop = screen.scrollHeight;
  };
  const dim = (t: string) => ({ t, c: 'dim' });
  const key = (t: string, width = 10) => ({ t: t.padEnd(Math.max(width, t.length + 1)), c: 'key' });

  async function trace() {
    const edge = await getTrace();
    const { firstByte, ready, kilobytes } = loadTimes();
    print([key(x.you), x.yourBrowser]);
    if (edge) {
      const proto = edge.http.toUpperCase();
      const place = cities[edge.colo] ? `${cities[edge.colo]} (${edge.colo})` : edge.colo;
      print([key(x.edge), `${x.edgeText} ${place} `, dim(`${proto} ${edge.tls.replace('TLSv', 'TLS ')}`)]);
    } else {
      print([key(x.edge), dim(x.noEdge)]);
    }
    if (data.commit) print([key(x.origin), `${x.built} `, dim(data.commit)]);
    const size = kilobytes ? `, ${kilobytes} kB ${x.sent}` : '';
    print([key(x.page), { t: `${x.first} ${firstByte} ms, ${x.ready} ${ready} ms`, c: 'ok' }, dim(size)]);
  }

  const slugs = Math.max(...data.projects.map((p) => p.slug.length));
  const listProjects = () => data.projects.forEach((p) => print([{ t: p.slug, href: p.url }, dim(`${' '.repeat(slugs - p.slug.length + 2)}${p.title}`)]));

  const commands: Record<string, (arg: string) => void | Promise<void>> = {
    help() {
      print(`${x.help}:`);
      for (const [name, desc] of Object.entries(x.desc)) print([key(name, 13), dim(desc)]);
    },
    trace,
    projects: listProjects,
    open(arg) {
      const p = data.projects.find((p) => p.slug === arg);
      if (!p) return print(arg ? `${arg}: ${x.noProject}` : `${x.usage}: open <${data.projects[0].slug}>`);
      print(`${x.opening} ${p.title}`);
      location.href = p.url;
    },
    skills: () => data.skills.forEach(([k, v]) => { print({ t: k, c: 'key' }); print(`  ${v}`); }),
    homelab: () => data.homelab.forEach(([k, v]) => print([key(k, 16), v])),
    'ansible-run'() {
      print(dim(x.sample));
      print([{ t: '$ ', c: 'ok' }, 'ansible-playbook site.yml --check --diff']);
      for (const [task, state] of [['harden_sshd', 'ok'], ['manage_fail2ban', 'ok'], ['proxmox_scripts', 'changed'], ['deploy_portainer_backup', 'ok']]) {
        print([{ t: state.padEnd(9), c: state === 'ok' ? 'ok' : 'warn' }, task]);
      }
    },
    certs: () => data.certs.forEach(([k, v]) => print([key(k), v])),
    whoami: () => { print(`Oussama Karem. ${data.role}.`); print(data.lead); },
    contact() {
      print([key('email'), { t: data.email, href: `mailto:${data.email}` }]);
      print([key('linkedin'), { t: 'in/oussama-karem', href: data.linkedin }]);
      print([key('github'), { t: 'speedrapide10', href: data.github }]);
    },
    theme(arg) {
      if (!['light', 'dark', 'system'].includes(arg)) return print(`${x.usage}: theme light|dark|system`);
      applyTheme(arg);
      print([key('theme'), arg]);
    },
    en: () => { location.href = '/'; },
    fr: () => { location.href = '/fr/'; },
    clear: () => log.replaceChildren(),
    // Muscle memory
    ls: listProjects,
    uname: () => print('Linux karem 7.0.0 x86_64 GNU/Linux'),
    date: () => print(new Date().toLocaleString(data.lang, { timeZone: 'Africa/Casablanca', dateStyle: 'full', timeStyle: 'long' })),
    history: () => past.forEach((c, i) => print([dim(`${i + 1}`.padStart(4) + '  '), c])),
    sudo: () => print(x.sudo),
    rm: () => print(x.rm),
    exit: () => print(x.exit),
  };
  const names = Object.keys(commands);

  async function run(raw: string) {
    const line = raw.trim();
    if (!line) return;
    if (past.at(-1) !== line) past.push(line);
    cursor = past.length;
    print([{ t: '$ ', c: 'ok' }, { t: line, c: 'cmd' }]);
    const asked = log.lastElementChild;
    const [name, ...rest] = line.toLowerCase().split(/\s+/);
    const command = Object.hasOwn(commands, name) ? commands[name] : undefined;
    if (command) await command(rest.join(' '));
    else print(`${name}: ${x.notFound}`);
    // Long answers are read from their first line.
    if (asked?.isConnected) screen.scrollTop = Math.min(screen.scrollTop, screen.scrollTop + asked.getBoundingClientRect().top - screen.getBoundingClientRect().top - 12);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void run(input.value);
    input.value = '';
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (!past.length) return;
      e.preventDefault();
      cursor = Math.max(0, Math.min(past.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = past[cursor] ?? '';
    } else if (e.key === 'Tab' && !e.shiftKey && input.value) {
      // Tab completes only when there is something to complete, so keyboard users are never trapped here.
      const [name, arg] = input.value.toLowerCase().split(/\s+/, 2);
      const pool = arg === undefined ? names : name === 'open' ? data.projects.map((p) => p.slug) : name === 'theme' ? ['light', 'dark', 'system'] : [];
      const word = arg ?? name;
      const found = pool.filter((n) => n.startsWith(word) && n !== word);
      if (!found.length) return;
      e.preventDefault();
      if (found.length === 1) input.value = arg === undefined ? found[0] : `${name} ${found[0]}`;
      else print(dim(found.join('  ')));
    }
  });

  root.querySelectorAll<HTMLButtonElement>('[data-run]').forEach((b) => b.addEventListener('click', () => run(b.dataset.run!)));
  screen.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('a') && !getSelection()?.toString()) input.focus({ preventScroll: true });
  });

  // Timings are only final once the page has loaded.
  const first = async () => {
    // Types the first command, and stops at once if the visitor starts using the terminal.
    const word = 'trace';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (let i = 0; i <= word.length; i++) {
        if (past.length || document.activeElement === input) break;
        input.value = word.slice(0, i);
        await new Promise((r) => setTimeout(r, i === word.length ? 260 : 90));
      }
    }
    if (word.startsWith(input.value)) input.value = '';
    if (!past.length) void run(word);
  };
  if (document.readyState === 'complete') void first();
  else addEventListener('load', first, { once: true });
}
