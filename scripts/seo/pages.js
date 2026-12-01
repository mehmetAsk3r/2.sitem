// Adres başına başlık, açıklama, JSON-LD ve okunabilir gövde HTML'i üretir.
const { escapeHtml: e, stripHtml, truncate } = require("./escape");

const SITE = "https://mehmetasker.com";
const PERSON_ID = `${SITE}/#person`;
const WEBSITE_ID = `${SITE}/#website`;

const url = (path) => (path === "/" ? `${SITE}/` : `${SITE}${path}`);
const desc = (s) => truncate(stripHtml(s), 160);
const ctx = (o) => ({ "@context": "https://schema.org", ...o });

const NAV = [
  ["/", "Home"],
  ["/about", "About"],
  ["/blog", "Blog"],
  ["/work", "Work"],
  ["/skills", "My Skills"],
  ["/services", "Services"],
  ["/music", "Music & Podcast"],
];

function person(profile) {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: profile.name,
    alternateName: profile.alternateName,
    jobTitle: profile.jobTitle,
    description: desc(profile.bio),
    url: `${SITE}/`,
    sameAs: profile.sameAs,
  };
}

function frame(profile, inner) {
  const nav = NAV.map(([href, label]) => `<li><a href="${href}">${e(label)}</a></li>`).join("");
  const links = profile.sameAs.map((u) => `<li><a href="${e(u)}" rel="me">${e(u.replace(/^https:\/\/(www\.)?/, ""))}</a></li>`).join("");
  return (
    `<header><p><a href="/">${e(profile.name)}</a> — ${e(profile.jobTitle)}</p>` +
    `<nav aria-label="Site"><ul>${nav}</ul></nav></header>` +
    `<main>${inner}</main>` +
    `<footer><p>${e(profile.name)} · ${e(profile.jobTitle)}</p><ul>${links}</ul></footer>`
  );
}

const paragraphs = (text) =>
  text.split("\n").filter((p) => p.trim()).map((p) => `<p>${e(p)}</p>`).join("");

function blogItem(b) {
  return `<li><article><h2><a href="/blog/${b.id}">${e(b.name)}</a></h2>` +
    `<p><time datetime="${e(b.datePublished)}">${e(b.date)}</time> · ${e(b.tags.join(", "))}</p>` +
    `<p>${e(b.summary)}</p></article></li>`;
}

function buildPages({ profile, blogs, works }) {
  const P = person(profile);
  const ref = { "@id": PERSON_ID };
  const today = new Date().toISOString().slice(0, 10);
  const latest = blogs.map((b) => b.datePublished).sort().pop() || today;
  const page = (o) => ({ lastmod: today, ...o, body: frame(profile, o.body) });
  const webPage = (path, name, description) =>
    ctx({ "@type": "WebPage", "@id": `${url(path)}#webpage`, url: url(path), name, description, inLanguage: "en-US", isPartOf: { "@id": WEBSITE_ID }, about: ref });

  const homeDesc = desc(`${profile.name} — ${profile.jobTitle}. ${profile.tagline} ${profile.bio}`);
  const pages = [
    page({
      path: "/", theme: "light", lastmod: latest,
      title: `${profile.name} | ${profile.jobTitle}`,
      description: homeDesc,
      jsonLd: [
        ctx({ "@type": "WebSite", "@id": WEBSITE_ID, url: `${SITE}/`, name: profile.name, inLanguage: "en-US", publisher: ref }),
        ctx(P),
      ],
      body:
        `<h1>${e(profile.name)}</h1><p><strong>${e(profile.jobTitle)}</strong> — ${e(profile.tagline)}</p>` +
        paragraphs(profile.bio) +
        `<h2>Latest posts</h2><ul>${blogs.map(blogItem).join("")}</ul>` +
        `<h2>Work</h2><ul>${works.map((w) => `<li><a href="/work">${e(w.name)}</a> — ${e(w.description)}</li>`).join("")}</ul>`,
    }),
    page({
      path: "/about", theme: "dark",
      title: `About | ${profile.name}`,
      description: desc(profile.bio),
      jsonLd: [ctx({ "@type": "ProfilePage", url: url("/about"), name: `About | ${profile.name}`, inLanguage: "en-US", mainEntity: P })],
      body: `<h1>About</h1><p><strong>${e(profile.name)}</strong> — ${e(profile.jobTitle)}</p>${paragraphs(profile.bio)}`,
    }),
    page({
      path: "/blog", theme: "light", lastmod: latest,
      title: `Blog | ${profile.name}`,
      description: desc(`Blog posts by ${profile.name}: ${blogs.map((b) => b.name).join(", ")}.`),
      jsonLd: [ctx({
        "@type": "Blog", url: url("/blog"), name: `${profile.name} Blog`, inLanguage: "en-US", author: ref,
        blogPost: blogs.map((b) => ({ "@type": "BlogPosting", headline: b.name, url: url(`/blog/${b.id}`), datePublished: b.datePublished })),
      })],
      body: `<h1>Blog</h1><ul>${blogs.map(blogItem).join("")}</ul>`,
    }),
    ...blogs.map((b) => page({
      path: `/blog/${b.id}`, theme: "light", lastmod: b.datePublished,
      title: `${b.name} | ${profile.name}`,
      description: desc(b.summary),
      jsonLd: [
        ctx({
          "@type": "BlogPosting", "@id": `${url(`/blog/${b.id}`)}#post`, headline: b.name, description: desc(b.summary),
          url: url(`/blog/${b.id}`), mainEntityOfPage: url(`/blog/${b.id}`), datePublished: b.datePublished,
          inLanguage: "en-US", keywords: b.tags.join(", "), author: ref, publisher: ref,
          // Yalnızca sitenin kendi görseli: dış kaynaklı yer tutucu Google sonuçlarında yanlış görsel gösterirdi.
          ...(b.imgSrc && (b.imgSrc.startsWith("/") || b.imgSrc.startsWith(`${SITE}/`)) ? { image: b.imgSrc.startsWith("/") ? `${SITE}${b.imgSrc}` : b.imgSrc } : {}),
        }),
        ctx({
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
            { "@type": "ListItem", position: 2, name: "Blog", item: url("/blog") },
            { "@type": "ListItem", position: 3, name: b.name, item: url(`/blog/${b.id}`) },
          ],
        }),
      ],
      body:
        `<article><h1>${e(b.name)}</h1>` +
        `<p>${e(profile.name)} · <time datetime="${e(b.datePublished)}">${e(b.date)}</time> · ${e(b.tags.join(", "))}</p>` +
        `<p><em>${e(b.summary)}</em></p>${b.description}</article>` +
        `<p><a href="/blog">← All posts</a></p>`,
    })),
    page({
      path: "/work", theme: "dark",
      title: `Work | ${profile.name}`,
      description: desc(`Projects by ${profile.name}: ${works.map((w) => w.name).join(", ")}.`),
      jsonLd: [
        ctx({ "@type": "CollectionPage", url: url("/work"), name: `Work | ${profile.name}`, inLanguage: "en-US", about: ref }),
        ctx({
          "@type": "ItemList",
          itemListElement: works.map((w, i) => ({
            "@type": "ListItem", position: i + 1,
            item: {
              "@type": "SoftwareSourceCode", name: w.name, description: w.description, author: ref,
              keywords: w.tags.join(", "),
              ...(w.demo ? { url: w.demo } : {}),
              ...(w.github ? { codeRepository: w.github } : {}),
            },
          })),
        }),
      ],
      body:
        `<h1>Work</h1><ul>` +
        works.map((w) =>
          `<li><article><h2>${e(w.name)}</h2><p>${e(w.description)}</p><p>${e(w.tags.join(", "))}</p>` +
          (w.demo ? `<p><a href="${e(w.demo)}">Live demo</a></p>` : "") +
          (w.github ? `<p><a href="${e(w.github)}">Source code (GitHub)</a></p>` : "") +
          `</article></li>`).join("") +
        `</ul>`,
    }),
    page({
      path: "/skills", theme: "light",
      title: `My Skills | ${profile.name}`,
      description: desc(`Skills and services of ${profile.name}: book an appointment or subscribe to the newsletter.`),
      jsonLd: [webPage("/skills", `My Skills | ${profile.name}`, `Skills of ${profile.name}.`)],
      body:
        `<h1>My Skills</h1><p>${e(profile.name)} is a ${e(profile.jobTitle.toLowerCase())} building web applications. ` +
        `Technologies used in projects: ${e([...new Set(works.flatMap((w) => w.tags))].join(", "))}.</p>` +
        `<p>On this page you can book an appointment for a service and subscribe to the newsletter.</p>`,
    }),
    page({
      path: "/services", theme: "dark",
      title: `Services | ${profile.name}`,
      description: desc(`Services offered by ${profile.name} and appointment booking.`),
      jsonLd: [webPage("/services", `Services | ${profile.name}`, `Services and appointments with ${profile.name}.`)],
      body: `<h1>Services</h1><p>Browse the services offered by ${e(profile.name)} and book an appointment at a convenient day and time.</p>`,
    }),
    page({
      path: "/music", theme: "dark",
      title: `Music & Podcast | ${profile.name}`,
      description: desc(`Music and podcast list by ${profile.name}.`),
      jsonLd: [webPage("/music", `Music & Podcast | ${profile.name}`, `Music and podcast list by ${profile.name}.`)],
      body: `<h1>Music &amp; Podcast</h1><p>Music and podcast episodes that ${e(profile.name)} listens to and shares.</p>`,
    }),
  ];
  return pages;
}

module.exports = { buildPages, SITE, PERSON_ID, NAV, url };
