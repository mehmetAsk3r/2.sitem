// Adres başına başlık, açıklama, JSON-LD ve okunabilir gövde HTML'i üretir.
const { escapeHtml: e, stripHtml, truncate } = require("./escape");

const SITE = "https://mehmetasker.com";
const PERSON_ID = `${SITE}/#person`;
const WEBSITE_ID = `${SITE}/#website`;

const url = (path) => (path === "/" ? `${SITE}/` : `${SITE}${path}`);
const desc = (s) => truncate(stripHtml(s), 160);
const ctx = (o) => ({ "@context": "https://schema.org", ...o });

const NAV = [
  ["/", "Ana Sayfa"],
  ["/about", "Hakkımda"],
  ["/blog", "Blog"],
  ["/work", "Projeler"],
  ["/skills", "Yeteneklerim"],
  ["/services", "Hizmetler"],
  ["/music", "Müzik ve Podcast"],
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
    ctx({ "@type": "WebPage", "@id": `${url(path)}#webpage`, url: url(path), name, description, inLanguage: "tr-TR", isPartOf: { "@id": WEBSITE_ID }, about: ref });

  const homeDesc = desc(`${profile.name} — ${profile.jobTitle}. ${profile.tagline} ${profile.bio}`);
  const pages = [
    page({
      path: "/", theme: "light", lastmod: latest,
      title: `${profile.name} | ${profile.jobTitle}`,
      description: homeDesc,
      jsonLd: [
        ctx({ "@type": "WebSite", "@id": WEBSITE_ID, url: `${SITE}/`, name: profile.name, inLanguage: "tr-TR", publisher: ref }),
        ctx(P),
      ],
      body:
        `<h1>${e(profile.name)}</h1><p><strong>${e(profile.jobTitle)}</strong> — ${e(profile.tagline)}</p>` +
        paragraphs(profile.bio) +
        `<h2>Son yazılar</h2><ul>${blogs.map(blogItem).join("")}</ul>` +
        `<h2>Projeler</h2><ul>${works.map((w) => `<li><a href="/work">${e(w.name)}</a> — ${e(w.description)}</li>`).join("")}</ul>`,
    }),
    page({
      path: "/about", theme: "dark",
      title: `Hakkımda | ${profile.name}`,
      description: desc(profile.bio),
      jsonLd: [ctx({ "@type": "ProfilePage", url: url("/about"), name: `Hakkımda | ${profile.name}`, inLanguage: "tr-TR", mainEntity: P })],
      body: `<h1>Hakkımda</h1><p><strong>${e(profile.name)}</strong> — ${e(profile.jobTitle)}</p>${paragraphs(profile.bio)}`,
    }),
    page({
      path: "/blog", theme: "light", lastmod: latest,
      title: `Blog | ${profile.name}`,
      description: desc(`${profile.name} blogu: ${blogs.map((b) => b.name).join(", ")}.`),
      jsonLd: [ctx({
        "@type": "Blog", url: url("/blog"), name: `${profile.name} Blog`, inLanguage: "tr-TR", author: ref,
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
          inLanguage: "tr-TR", keywords: b.tags.join(", "), author: ref, publisher: ref,
          ...(b.imgSrc ? { image: b.imgSrc } : {}),
        }),
        ctx({
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${SITE}/` },
            { "@type": "ListItem", position: 2, name: "Blog", item: url("/blog") },
            { "@type": "ListItem", position: 3, name: b.name, item: url(`/blog/${b.id}`) },
          ],
        }),
      ],
      body:
        `<article><h1>${e(b.name)}</h1>` +
        `<p>${e(profile.name)} · <time datetime="${e(b.datePublished)}">${e(b.date)}</time> · ${e(b.tags.join(", "))}</p>` +
        `<p><em>${e(b.summary)}</em></p>${b.description}</article>` +
        `<p><a href="/blog">← Tüm yazılar</a></p>`,
    })),
    page({
      path: "/work", theme: "dark",
      title: `Projeler | ${profile.name}`,
      description: desc(`${profile.name} projeleri: ${works.map((w) => w.name).join(", ")}.`),
      jsonLd: [
        ctx({ "@type": "CollectionPage", url: url("/work"), name: `Projeler | ${profile.name}`, inLanguage: "tr-TR", about: ref }),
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
        `<h1>Projeler</h1><ul>` +
        works.map((w) =>
          `<li><article><h2>${e(w.name)}</h2><p>${e(w.description)}</p><p>${e(w.tags.join(", "))}</p>` +
          (w.demo ? `<p><a href="${e(w.demo)}">Canlı demo</a></p>` : "") +
          (w.github ? `<p><a href="${e(w.github)}">Kaynak kod (GitHub)</a></p>` : "") +
          `</article></li>`).join("") +
        `</ul>`,
    }),
    page({
      path: "/skills", theme: "light",
      title: `Yeteneklerim | ${profile.name}`,
      description: desc(`${profile.name} yetenekleri ve hizmetleri; randevu alma ve bülten aboneliği.`),
      jsonLd: [webPage("/skills", `Yeteneklerim | ${profile.name}`, `${profile.name} yetenekleri.`)],
      body:
        `<h1>Yeteneklerim</h1><p>${e(profile.name)}, ${e(profile.jobTitle.toLocaleLowerCase("tr"))} olarak web uygulamaları geliştiriyor. ` +
        `Projelerde kullandığı teknolojiler: ${e([...new Set(works.flatMap((w) => w.tags))].join(", "))}.</p>` +
        `<p>Bu sayfadan hizmetler için randevu alabilir ve bültene abone olabilirsiniz.</p>`,
    }),
    page({
      path: "/services", theme: "dark",
      title: `Hizmetler | ${profile.name}`,
      description: desc(`${profile.name} hizmetleri ve randevu alma sayfası.`),
      jsonLd: [webPage("/services", `Hizmetler | ${profile.name}`, `${profile.name} hizmetleri ve randevu.`)],
      body: `<h1>Hizmetler</h1><p>${e(profile.name)} tarafından sunulan hizmetleri inceleyip uygun bir gün ve saat için randevu alabilirsiniz.</p>`,
    }),
    page({
      path: "/music", theme: "dark",
      title: `Müzik ve Podcast | ${profile.name}`,
      description: desc(`${profile.name} müzik ve podcast listesi.`),
      jsonLd: [webPage("/music", `Müzik ve Podcast | ${profile.name}`, `${profile.name} müzik ve podcast listesi.`)],
      body: `<h1>Müzik ve Podcast</h1><p>${e(profile.name)}'in dinlediği ve paylaştığı müzikler ile podcast bölümleri.</p>`,
    }),
  ];
  return pages;
}

module.exports = { buildPages, SITE, PERSON_ID, NAV, url };
