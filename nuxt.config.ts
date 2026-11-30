const siteUrl = process.env.SITE_URL?.replace(/\/$/, "");

export default defineNuxtConfig({
  compatibilityDate: "2026-11-01",
  devtools: { enabled: false },
  css: ["~/assets/css/main.css"],
  runtimeConfig: { public: { turnstileSiteKey: "" } },
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      title: "Anderson Informatics — Thoughtful information solutions",
      meta: [
        {
          name: "description",
          content:
            "Practical data, integration, and web development support for education and mission-driven organizations. Listening first. Building what fits.",
        },
        { name: "theme-color", content: "#f7f5ef" },
        { property: "og:title", content: "Anderson Informatics" },
        {
          property: "og:description",
          content: "Thoughtful solutions for complex information challenges.",
        },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "en_US" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(siteUrl
          ? [
              { property: "og:url", content: siteUrl },
              { property: "og:image", content: `${siteUrl}/og-image.png` },
              {
                property: "og:image:alt",
                content:
                  "Anderson Informatics. Thoughtful solutions for complex information challenges.",
              },
            ]
          : []),
        ...(!siteUrl ||
        (process.env.CONTEXT && process.env.CONTEXT !== "production")
          ? [{ name: "robots", content: "noindex, nofollow" }]
          : []),
      ],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        ...(siteUrl
          ? [{ rel: "canonical" as const, href: `${siteUrl}/` }]
          : []),
      ],
    },
  },
  nitro: { preset: "static", prerender: { routes: ["/"] } },
});
