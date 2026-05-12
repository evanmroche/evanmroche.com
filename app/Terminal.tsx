"use client";

import {
  KeyboardEvent,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SITE } from "@/lib/site";
import { faviconDataUri } from "@/lib/favicon";

type Line = { id: number; node: ReactNode };

const BANNER = String.raw`
  ███████╗██╗   ██╗ █████╗ ███╗   ██╗
  ██╔════╝██║   ██║██╔══██╗████╗  ██║
  █████╗  ██║   ██║███████║██╔██╗ ██║
  ██╔══╝  ╚██╗ ██╔╝██╔══██║██║╚██╗██║
  ███████╗ ╚████╔╝ ██║  ██║██║ ╚████║
  ╚══════╝  ╚═══╝  ╚═╝  ╚═╝╚═╝  ╚═══╝`;

const FILES: Record<string, () => ReactNode> = {
  "about.txt": () => (
    <>
      {SITE.about.map((p, i) => (
        <div key={i}>{p}</div>
      ))}
    </>
  ),
  "contact.txt": () => (
    <>
      <div>
        email   <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
      </div>
      <div>
        github  <a href={SITE.links.github} target="_blank" rel="noreferrer">{SITE.links.github}</a>
      </div>
      <div>
        in      <a href={SITE.links.linkedin} target="_blank" rel="noreferrer">{SITE.links.linkedin}</a>
      </div>
    </>
  ),
  "work.txt": () => (
    <>
      {SITE.projects.map((p) => (
        <div key={p.name}>
          <a href={p.url} target="_blank" rel="noreferrer">
            {p.name}
          </a>{" "}
          <span className="line dim">— {p.blurb}</span>
        </div>
      ))}
    </>
  ),
};

const FILE_NAMES = Object.keys(FILES);

type Cmd = {
  name: string;
  desc: string;
  run: (
    args: string[],
    ctx: { setTheme: (t: string) => void; clear: () => void }
  ) => ReactNode | Promise<ReactNode>;
};

function HelpTable({ rows }: { rows: { name: string; desc: string }[] }) {
  const width = rows.reduce((m, r) => Math.max(m, r.name.length), 0) + 2;
  return (
    <>
      {rows.map((r) => (
        <div key={r.name}>
          <span className="line accent">{r.name.padEnd(width)}</span>
          <span className="line dim">{r.desc}</span>
        </div>
      ))}
    </>
  );
}

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number | null>(null);
  const [theme, setThemeState] = useState<string>("green");
  const [booted, setBooted] = useState(false);
  const idRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  const setTheme = useCallback((t: string) => {
    setThemeState(t);
    if (typeof document !== "undefined") {
      if (t === "green") document.documentElement.removeAttribute("data-theme");
      else document.documentElement.setAttribute("data-theme", t);
    }
  }, []);

  const pushLine = useCallback((node: ReactNode) => {
    setLines((prev) => [...prev, { id: ++idRef.current, node }]);
  }, []);

  const runBoot = useCallback(() => {
    const seq: ReactNode[] = [
      <Banner key="b" />,
      <span key="t" className="line dim">{SITE.tagline}</span>,
      <span key="hint" className="line dim">
        type <span className="line accent">help</span> for commands, or try{" "}
        <span className="line accent">about</span>,{" "}
        <span className="line accent">work</span>,{" "}
        <span className="line accent">contact</span>.
      </span>,
      <span key="sp"> </span>,
    ];
    let i = 0;
    const tick = () => {
      if (i >= seq.length) return;
      pushLine(seq[i]);
      i++;
      setTimeout(tick, 90);
    };
    tick();
  }, [pushLine]);

  const clear = useCallback(() => {
    setLines([]);
    runBoot();
  }, [runBoot]);

  const commands = useMemo<Record<string, Cmd>>(() => {
    const cmds: Record<string, Cmd> = {
      help: {
        name: "help",
        desc: "show available commands",
        run: () => (
          <HelpTable
            rows={Object.values(cmds)
              .map((c) => ({ name: c.name, desc: c.desc }))
              .sort((a, b) => a.name.localeCompare(b.name))}
          />
        ),
      },
      about: {
        name: "about",
        desc: "who is this guy",
        run: () => FILES["about.txt"](),
      },
      work: {
        name: "work",
        desc: "things i've built",
        run: () => FILES["work.txt"](),
      },
      projects: {
        name: "projects",
        desc: "alias for `work`",
        run: () => FILES["work.txt"](),
      },
      contact: {
        name: "contact",
        desc: "how to reach me",
        run: () => FILES["contact.txt"](),
      },
      ls: {
        name: "ls",
        desc: "list files in this directory",
        run: () => (
          <div>
            {FILE_NAMES.map((f) => (
              <span key={f} className="line accent" style={{ marginRight: 16 }}>
                {f}
              </span>
            ))}
          </div>
        ),
      },
      cat: {
        name: "cat",
        desc: "print a file's contents (try `cat about.txt`)",
        run: (args) => {
          if (args.length === 0)
            return <span className="line err">cat: missing file operand</span>;
          const file = args[0];
          const reader = FILES[file];
          if (!reader)
            return (
              <span className="line err">
                cat: {file}: No such file or directory
              </span>
            );
          return reader();
        },
      },
      whoami: {
        name: "whoami",
        desc: "you",
        run: () => "visitor",
      },
      banner: {
        name: "banner",
        desc: "redraw the banner",
        run: () => <Banner />,
      },
      date: {
        name: "date",
        desc: "current date and time",
        run: () => new Date().toString(),
      },
      echo: {
        name: "echo",
        desc: "echo arguments",
        run: (args) => args.join(" "),
      },
      clear: {
        name: "clear",
        desc: "clear the screen",
        run: (_args, ctx) => {
          ctx.clear();
          return null;
        },
      },
      theme: {
        name: "theme",
        desc: "change color theme (green | amber | mono | vapor)",
        run: (args, ctx) => {
          const t = args[0];
          if (!t) {
            return (
              <>
                <div>current: {theme}</div>
                <div className="line dim">
                  available: green, amber, mono, vapor
                </div>
              </>
            );
          }
          if (!["green", "amber", "mono", "vapor"].includes(t))
            return (
              <span className="line err">
                theme: unknown theme "{t}" (try green, amber, mono, vapor)
              </span>
            );
          ctx.setTheme(t);
          return <span className="line dim">theme set to {t}</span>;
        },
      },
      neofetch: {
        name: "neofetch",
        desc: "system info",
        run: () => <Neofetch />,
      },
      sudo: {
        name: "sudo",
        desc: "elevate privileges",
        run: (args) => (
          <span className="line warn">
            {args[0] === "rm" && args[1]?.startsWith("-rf")
              ? "nice try."
              : `${SITE.handle} is not in the sudoers file. This incident will be reported.`}
          </span>
        ),
      },
      open: {
        name: "open",
        desc: "open a link in a new tab (try `open github`)",
        run: (args) => {
          const target = args[0];
          if (!target)
            return (
              <span className="line err">open: which one? (github, linkedin, email)</span>
            );
          const map: Record<string, string> = {
            github: SITE.links.github,
            gh: SITE.links.github,
            linkedin: SITE.links.linkedin,
            in: SITE.links.linkedin,
            email: `mailto:${SITE.email}`,
            mail: `mailto:${SITE.email}`,
          };
          const url = map[target];
          if (!url)
            return (
              <span className="line err">open: don't know "{target}"</span>
            );
          if (typeof window !== "undefined") window.open(url, "_blank");
          return <span className="line dim">opening {url} ...</span>;
        },
      },
      exit: {
        name: "exit",
        desc: "leave (you can't, really)",
        run: () => (
          <span className="line dim">
            you can't exit a terminal you live in.
          </span>
        ),
      },
    };
    return cmds;
  }, [theme]);

  const run = useCallback(
    async (raw: string) => {
      const trimmed = raw.trim();
      pushLine(<PromptEcho text={raw} />);
      if (!trimmed) return;

      setHistory((h) => (h[h.length - 1] === trimmed ? h : [...h, trimmed]));
      setHistIdx(null);

      const parts = trimmed.split(/\s+/);
      const name = parts[0];
      const args = parts.slice(1);
      const cmd = commands[name];

      if (!cmd) {
        pushLine(
          <span className="line err">
            {name}: command not found. type <span className="line accent">help</span>.
          </span>
        );
        return;
      }

      try {
        const out = await cmd.run(args, { setTheme, clear });
        if (out !== null && out !== undefined && out !== "")
          pushLine(<div>{out}</div>);
      } catch (err) {
        pushLine(
          <span className="line err">error: {String((err as Error).message ?? err)}</span>
        );
      }
    },
    [commands, pushLine, setTheme, clear]
  );

  useEffect(() => {
    if (booted) return;
    setBooted(true);
    runBoot();
  }, [booted, runBoot]);

  // keep scrolled to bottom and focus
  useEffect(() => {
    screenRef.current?.scrollIntoView({ block: "end" });
    inputRef.current?.focus();
  }, [lines]);

  useEffect(() => {
    const onClick = () => inputRef.current?.focus();
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = faviconDataUri(theme);
  }, [theme]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const v = value;
      setValue("");
      run(v);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const next = histIdx === null ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(next);
      setValue(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (history.length === 0 || histIdx === null) return;
      const next = histIdx + 1;
      if (next >= history.length) {
        setHistIdx(null);
        setValue("");
      } else {
        setHistIdx(next);
        setValue(history[next]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const parts = value.split(/\s+/);
      if (parts.length <= 1) {
        const candidates = Object.keys(commands).filter((c) => c.startsWith(parts[0] ?? ""));
        if (candidates.length === 1) setValue(candidates[0] + " ");
        else if (candidates.length > 1)
          pushLine(<span className="line dim">{candidates.join("  ")}</span>);
      } else if (parts[0] === "cat") {
        const stub = parts[1] ?? "";
        const candidates = FILE_NAMES.filter((f) => f.startsWith(stub));
        if (candidates.length === 1) setValue(`cat ${candidates[0]}`);
        else if (candidates.length > 1)
          pushLine(<span className="line dim">{candidates.join("  ")}</span>);
      }
    } else if (e.key === "l" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      clear();
    } else if (e.key === "c" && e.ctrlKey) {
      e.preventDefault();
      pushLine(<PromptEcho text={value + "^C"} />);
      setValue("");
    }
  };

  return (
    <div className="screen">
      <div className="window-bar" aria-hidden>
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="title">{SITE.handle}@{SITE.host}: ~ — {SITE.shell}</span>
      </div>

      <div className="history">
        {lines.map((l) => (
          <div key={l.id} className="line">{l.node}</div>
        ))}
      </div>

      <div className="prompt-line">
        <Prompt />
        <span className="input-wrap">
          <input
            ref={inputRef}
            className="input"
            value={value}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            aria-label="terminal input"
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </span>
      </div>

      <div ref={screenRef} />
    </div>
  );
}

function Prompt() {
  return (
    <span className="prompt">
      {SITE.handle}
      <span className="sep">@</span>
      {SITE.host}
      <span className="sep">:</span>
      <span className="path">~</span>
      <span className="sep">$</span>
    </span>
  );
}

function PromptEcho({ text }: { text: string }) {
  return (
    <span>
      <Prompt /> <span className="line cmd">{text}</span>
    </span>
  );
}

function Banner() {
  return <pre className="banner">{BANNER}</pre>;
}

function Neofetch() {
  const rows: [string, ReactNode][] = [
    ["user", `${SITE.handle}@${SITE.host}`],
    ["os", "WebOS (browser-native)"],
    ["shell", SITE.shell],
    ["uptime", "just woke up"],
    ["editor", "neovim, sometimes zed"],
    ["lang", "ts · py · go"],
    ["motto", SITE.tagline],
  ];
  const w = rows.reduce((m, [k]) => Math.max(m, k.length), 0) + 2;
  return (
    <div>
      {rows.map(([k, v]) => (
        <div key={k}>
          <span className="line accent">{k.padEnd(w)}</span>
          <span>{v}</span>
        </div>
      ))}
    </div>
  );
}
