<script setup lang="ts">
const contact = ref(false);
const privacy = ref(false);
const ready = ref(false);
onMounted(() => {
  ready.value = true;
});
</script>

<template>
  <div>
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header wrap">
      <a class="wordmark" href="#" aria-label="Anderson Informatics home">
        <img src="/brand/signature.svg" alt="" width="43" height="49" />
        <span class="wordmark-text"
          ><span class="wordmark-name">Anderson</span
          ><span class="wordmark-sub" aria-hidden="true"
            ><span v-for="(letter, index) in 'INFORMATICS'" :key="index">{{
              letter
            }}</span></span
          ></span
        >
      </a>
      <nav aria-label="Main navigation">
        <a href="#services">Services</a>
        <a href="#approach">Approach</a>
        <button
          class="button button-small"
          :disabled="!ready"
          aria-haspopup="dialog"
          @click="contact = true"
        >
          Get in touch <span aria-hidden="true">↗</span>
        </button>
      </nav>
    </header>

    <main id="main">
      <section class="hero wrap" aria-labelledby="hero-title">
        <div class="hero-copy">
          <p class="eyebrow">
            <span class="small-line" /> People first. Possibilities next.
          </p>
          <h1 id="hero-title">
            Thoughtful solutions for <em>complex information</em> challenges.
          </h1>
          <p class="hero-description">
            Helping education and mission-driven organizations connect their
            data, improve everyday processes, and build tools that work for the
            people using them.
          </p>
          <button
            class="button"
            :disabled="!ready"
            aria-haspopup="dialog"
            @click="contact = true"
          >
            Get in touch <span aria-hidden="true">↗</span>
          </button>
          <p class="hero-note">A clearer path starts with a conversation.</p>
        </div>
        <div class="hero-art" aria-hidden="true">
          <svg viewBox="0 0 460 520" fill="none">
            <defs>
              <pattern
                id="dots"
                width="18"
                height="18"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="1" cy="1" r="1" fill="#c6ccc7" />
              </pattern>
            </defs>
            <rect
              class="notebook-paper"
              x="4"
              y="14"
              width="452"
              height="492"
              rx="18"
              fill="#eeeee6"
            />
            <rect
              x="4"
              y="14"
              width="452"
              height="492"
              rx="18"
              fill="url(#dots)"
            />
            <text
              class="art-caption art-caption-top"
              x="230"
              y="65"
              text-anchor="middle"
            >
              A clearer path from complexity.
            </text>
            <g class="context-paths" stroke-width="1.5" stroke-linecap="round">
              <path d="M135 133C165 133 151 241 204 241" stroke="#99ab98" />
              <path d="M118 226C153 226 158 255 194 255" stroke="#b9a688" />
              <path d="M151 303C174 303 163 271 194 271" stroke="#91a4b7" />
              <path d="M125 396C177 396 150 285 204 285" stroke="#ad9eb1" />
            </g>
            <g stroke="#527dc2" stroke-width="1.6" stroke-linecap="round">
              <path d="M265 263Q277 262 289 262" />
              <path d="M289 262V181Q289 172 298 172H307" />
              <path d="M289 262H307" />
              <path d="M289 262V343Q289 352 298 352H307" />
            </g>
            <g
              class="context-note"
              transform="translate(0 -33) rotate(-7 74 173)"
            >
              <path
                class="note-outline"
                d="M33 147C64 145 96 148 131 146Q135 146 135 151C134 166 136 182 134 196Q135 201 130 200C97 199 65 202 33 200Q28 200 29 195C30 179 28 165 30 151Q29 147 33 147Z"
                fill="#f7f5ef"
                stroke="#acb8a6"
              />
              <circle
                cx="48"
                cy="165"
                r="4"
                stroke="#637b60"
                stroke-width="1.2"
              />
              <path
                d="M41 180C41 171 55 171 55 180"
                stroke="#637b60"
                stroke-width="1.2"
              />
              <text x="65" y="178">People</text>
            </g>
            <g
              class="context-note"
              transform="translate(0 -43) rotate(4 57 265)"
            >
              <path
                class="note-outline"
                d="M17 239C48 237 80 240 114 238Q119 237 118 243C117 258 120 275 118 288Q118 293 113 292C79 291 47 294 17 291Q12 292 13 287C14 271 11 255 13 243Q12 239 17 239Z"
                fill="#f7f5ef"
                stroke="#c0b299"
              />
              <circle
                cx="32"
                cy="265"
                r="7"
                stroke="#9d855d"
                stroke-width="1.2"
              />
              <circle cx="32" cy="265" r="2" fill="#9d855d" />
              <text x="43" y="270">Priorities</text>
            </g>
            <g
              class="context-note"
              transform="translate(0 -49) rotate(-3 90 355)"
            >
              <path
                class="note-outline"
                d="M50 329C80 327 113 330 147 328Q152 328 151 333C150 349 153 365 151 378Q152 383 147 382C115 381 80 384 50 382Q45 382 46 377C47 360 44 345 46 333Q45 329 50 329Z"
                fill="#f7f5ef"
                stroke="#a8b6c3"
              />
              <path
                d="M59 347H72M59 353H72M59 359H68"
                stroke="#70889d"
                stroke-width="1.2"
                stroke-linecap="round"
              />
              <text x="82" y="350">
                <tspan x="82">Existing</tspan>
                <tspan x="82" dy="20">tools</tspan>
              </text>
            </g>
            <g class="context-note" transform="rotate(3 64 393)">
              <path
                class="note-outline"
                d="M24 367C54 365 88 368 121 366Q126 365 125 372C124 387 127 402 125 416Q125 421 120 420C87 419 55 422 24 419Q19 420 20 415C21 400 18 383 20 371Q19 367 24 367Z"
                fill="#f7f5ef"
                stroke="#b3a7b8"
              />
              <g stroke="#8d7695" stroke-width="1.2">
                <ellipse cx="39" cy="385" rx="7" ry="3" />
                <path
                  d="M32 385V399C32 403 46 403 46 399V385M32 392C32 396 46 396 46 392"
                />
              </g>
              <text x="55" y="388">
                <tspan x="55">Data</tspan>
                <tspan x="55" dy="20">sources</tspan>
              </text>
            </g>
            <circle
              cx="229"
              cy="263"
              r="36"
              fill="none"
              stroke="#527dc2"
              stroke-width="1.6"
            />
            <g stroke="#4268a7" stroke-width="1.4" stroke-linejoin="round">
              <path d="M214 250H235V265H222L216 270V265H214Z" />
              <path d="M235 255H244V273H240V278L233 273H225V268" />
            </g>
            <text class="art-stage" x="229" y="319" text-anchor="middle">
              Listen &amp;
            </text>
            <text class="art-stage" x="229" y="341" text-anchor="middle">
              connect
            </text>
            <g class="solution-note">
              <rect
                class="note-outline"
                x="307"
                y="145"
                width="126"
                height="54"
                rx="4"
                fill="none"
                stroke="#91a9c9"
              />
              <rect
                class="note-outline"
                x="307"
                y="235"
                width="126"
                height="54"
                rx="4"
                fill="none"
                stroke="#91a9c9"
              />
              <rect
                class="note-outline"
                x="307"
                y="325"
                width="126"
                height="54"
                rx="4"
                fill="none"
                stroke="#91a9c9"
              />
              <g
                stroke="#4268a7"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  d="M320 166H326V172H320ZM329 172H335V178H329ZM326 169H332V172"
                />
                <path d="M320 268V256M326 268V260M332 268V253M318 271H336" />
                <rect x="319" y="344" width="18" height="15" rx="2" />
                <path d="M319 349H337M324 353H332" />
              </g>
              <text x="343" y="167">
                <tspan x="343">Connected</tspan>
                <tspan x="343" dy="20">data</tspan>
              </text>
              <text x="343" y="257">
                <tspan x="343">Clearer</tspan>
                <tspan x="343" dy="20">decisions</tspan>
              </text>
              <text x="343" y="347">
                <tspan x="343">Useful</tspan>
                <tspan x="343" dy="20">tools</tspan>
              </text>
            </g>
            <circle cx="289" cy="262" r="3.5" fill="#527dc2" />
            <text
              class="art-caption art-caption-bottom"
              x="230"
              y="456"
              text-anchor="middle"
            >
              <tspan x="230">Understand the whole.</tspan>
              <tspan x="230" dy="23">Connect what matters.</tspan>
            </text>
          </svg>
        </div>
      </section>

      <section class="listening-strip" aria-label="Our philosophy">
        <div class="wrap listening-inner">
          <span class="eyebrow">The starting point</span>
          <p>
            Good solutions start with <em>listening.</em
            ><span>
              To your goals, your constraints, and the people doing the
              work.</span
            >
          </p>
        </div>
      </section>

      <section
        id="services"
        class="section wrap"
        aria-labelledby="services-title"
      >
        <div class="section-intro">
          <p class="eyebrow">01 / How we can help</p>
          <h2 id="services-title">
            Practical support.<br /><em>Shaped around your needs.</em>
          </h2>
          <p>
            No one-size-fits-all systems. Just the right mix of insight,
            connection, and thoughtful development to help your organization
            move forward.
          </p>
        </div>
        <div class="services-grid">
          <article
            v-for="(service, index) in [
              {
                title: 'Connected data. Smoother workflows.',
                text: 'Bring information together across existing platforms, reduce repetitive work, and make handoffs more dependable.',
                detail: 'Integrations · APIs · Workflow automation',
                icon: 'connect',
              },
              {
                title: 'Analysis that supports decisions.',
                text: 'Turn complex or disconnected information into clear reports, useful visualizations, and context for planning and action.',
                detail: 'Data analysis · Reporting · Visualization',
                icon: 'analysis',
              },
              {
                title: 'Tools built for real work.',
                text: 'Focused web applications for registration, scheduling, data collection, and the workflows that off-the-shelf systems don’t quite fit.',
                detail: 'Custom applications · Data collection · Tracking',
                icon: 'tools',
              },
              {
                title: 'Enrollment & geospatial insight.',
                text: 'Understand enrollment patterns, admissions processes, boundaries, and location-based questions with carefully designed decision-support tools.',
                detail: 'Enrollment planning · Admissions · Mapping',
                icon: 'map',
              },
            ]"
            :key="service.icon"
            class="service-card"
          >
            <div class="card-top">
              <svg
                viewBox="0 0 40 40"
                fill="none"
                stroke="currentColor"
                stroke-width="1.3"
                aria-hidden="true"
              >
                <g v-if="index === 0">
                  <rect x="3" y="4" width="12" height="12" rx="3" />
                  <rect x="25" y="24" width="12" height="12" rx="3" />
                  <path d="M15 10h10a6 6 0 0 1 6 6v8M9 16v9a6 6 0 0 0 6 6h10" />
                </g>
                <g v-else-if="index === 1">
                  <path d="M5 5v29h30M12 27v-9m9 9V9m9 18V15" />
                  <circle cx="21" cy="7" r="2" />
                </g>
                <g v-else-if="index === 2">
                  <rect x="3" y="6" width="34" height="27" rx="3" />
                  <path d="M3 14h34m-24 6-5 4 5 4m14-8 5 4-5 4m-5-9-4 10" />
                  <path d="M8 10h1m3 0h1" />
                </g>
                <g v-else>
                  <path
                    d="m3 10 11-5 12 5 11-5v26l-11 5-12-5-11 5Zm11-5v26m12-9v14"
                  />
                  <path d="M31 12a6 6 0 1 0-12 0c0 5 6 10 6 10s6-5 6-10Z" />
                  <circle cx="25" cy="12" r="2" />
                </g></svg
              ><span class="card-number">0{{ index + 1 }}</span>
            </div>
            <h3>{{ service.title }}</h3>
            <p>{{ service.text }}</p>
            <p class="service-detail">{{ service.detail }}</p>
          </article>
        </div>
      </section>

      <section
        class="experience-section section"
        aria-labelledby="experience-title"
      >
        <div class="wrap">
          <div class="section-heading">
            <div>
              <p class="eyebrow">02 / Experience in practice</p>
              <h2 id="experience-title">
                Complex behind the scenes.<br /><em>Simpler for the people.</em>
              </h2>
            </div>
            <p>
              Drawn from experience: practical solutions that make everyday work
              simpler for staff, families, and communities.
            </p>
          </div>
          <div class="experience-grid">
            <article>
              <span class="tag">Admissions & custom tools</span>
              <h3>A smoother<br />admissions day.</h3>
              <p>
                Busy testing days meant coordinating registration, proctoring,
                and dismissal. Connecting those steps in one web application
                helped reduce friction for staff and families.
              </p>
              <div class="outcome">
                <span aria-hidden="true">↳</span> Less coordination. More care.
              </div>
            </article>
            <article>
              <span class="tag">Integration & automation</span>
              <h3>Information that moves<br />with the work.</h3>
              <p>
                Enrollment teams needed a shared picture without giving up
                familiar tools. Connected intake forms, databases, and
                school-level tracking files supported coordination and
                reporting.
              </p>
              <div class="outcome">
                <span aria-hidden="true">↳</span> Familiar tools. Better
                connected.
              </div>
            </article>
            <article>
              <span class="tag">Geospatial & outreach</span>
              <h3>A clearer route<br />to community.</h3>
              <p>
                Outreach teams needed usable information in the field. Combining
                intake data with route planning turned scattered records into
                practical canvassing materials.
              </p>
              <div class="outcome">
                <span aria-hidden="true">↳</span> Useful insight. Out in the
                world.
              </div>
            </article>
          </div>
        </div>
      </section>

      <section
        id="approach"
        class="section wrap approach-section"
        aria-labelledby="approach-title"
      >
        <div class="approach-heading">
          <p class="eyebrow">03 / A collaborative approach</p>
          <h2 id="approach-title">
            Listen first.<br />Connect the pieces.<br /><em
              >Build what fits.</em
            >
          </h2>
          <p>
            The best answer isn’t always a new system. Sometimes it’s making the
            tools you already have work better together.
          </p>
        </div>
        <ol class="approach-steps">
          <li>
            <span>01</span>
            <div>
              <h3>Understand before solving.</h3>
              <p>
                Start with the people, goals, and realities of your
                organization. What’s working? What’s getting in the way? What
                would make a meaningful difference?
              </p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <h3>Make the path clear.</h3>
              <p>
                Translate complex needs into a practical, shared plan—one that
                respects your existing tools, capacity, and priorities.
              </p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <h3>Build together. Keep learning.</h3>
              <p>
                Develop, test, and refine with the people who will use the
                result. Keep the work accurate, understandable, and grounded in
                everyday use.
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section class="founder-section wrap" aria-labelledby="founder-title">
        <div class="founder-mark" aria-hidden="true">
          <img src="/brand/signature.svg" width="90" height="102" alt="" />
        </div>
        <div>
          <p class="eyebrow">A personal commitment</p>
          <h2 id="founder-title">
            Human understanding.<br /><em>Technical follow-through.</em>
          </h2>
          <p>
            Anderson Informatics is led by Eric Anderson, whose experience spans
            education data, community engagement, urban planning, and full-stack
            development. The practice pairs an understanding of organizational
            needs with flexible technical skills to create practical,
            maintainable solutions.
          </p>
          <p>
            <strong>Informatics, in practice:</strong> Making information and
            technology work better for the people who depend on them.
          </p>
        </div>
      </section>

      <section class="closing-section" aria-labelledby="closing-title">
        <div class="wrap closing-inner">
          <p class="eyebrow">Let’s start with your challenge</p>
          <h2 id="closing-title">
            A little understanding.<br /><em>A lot of possibility.</em>
          </h2>
          <p>
            Have an information challenge that needs a thoughtful approach?<br />Tell
            us what’s getting in the way—and what you’d like to work better.
          </p>
          <button
            class="button"
            :disabled="!ready"
            aria-haspopup="dialog"
            @click="contact = true"
          >
            Get in touch <span aria-hidden="true">↗</span></button
          ><svg
            class="closing-motif"
            viewBox="0 0 240 220"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id="closing-dots"
                width="18"
                height="18"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="3" cy="3" r="1" fill="currentColor" opacity="0.5" />
              </pattern>
            </defs>
            <rect
              x="12"
              y="18"
              width="216"
              height="184"
              rx="24"
              fill="url(#closing-dots)"
            />
            <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
              <path d="M45 65H78Q90 65 90 77V98Q90 110 102 110H195" />
              <path d="M45 155H78Q90 155 90 143V122Q90 110 102 110" />
              <circle cx="45" cy="65" r="5" fill="#e7edf4" />
              <circle cx="45" cy="155" r="5" fill="#e7edf4" />
              <circle cx="195" cy="110" r="12" fill="#e7edf4" />
            </g>
            <circle cx="115" cy="110" r="3.5" fill="currentColor" />
            <circle cx="195" cy="110" r="4" fill="currentColor" />
          </svg>
        </div>
      </section>
    </main>
    <footer class="site-footer wrap">
      <span
        >Anderson Informatics<span class="footer-dot">·</span
        ><span class="footer-tagline">Thoughtful by design.</span></span
      >
      <div>
        <span>© {{ new Date().getFullYear() }} Anderson Informatics, LLC</span
        ><button
          class="text-button"
          :disabled="!ready"
          aria-haspopup="dialog"
          @click="privacy = true"
        >
          Privacy
        </button>
      </div>
    </footer>
    <ContactPanel v-model:open="contact" />
    <SlidePanel
      v-model:open="privacy"
      title="Your privacy"
      eyebrow="A clear understanding"
    >
      <div class="privacy-copy">
        <p>
          This website does not use visitor analytics or advertising trackers.
        </p>
        <h3>When you get in touch</h3>
        <p>
          Your name, email address, organization (if supplied), and message are
          used to respond to your inquiry. Please do not send student records or
          other sensitive personal information.
        </p>
        <h3>How your message is processed</h3>
        <p>
          Netlify hosts the website and processes form requests. Cloudflare
          Turnstile checks for automated abuse and processes technical browser
          and network information. Mailgun processes submitted messages for
          email delivery, and the receiving mailbox stores the resulting
          correspondence.
        </p>
        <p>
          These services may retain operational logs and message data according
          to their settings and policies. There is no separate application
          database of inquiries. Email open and click tracking are disabled for
          contact messages.
        </p>
        <h3>Your choices</h3>
        <p>
          Only submit information you are comfortable sharing for a business
          conversation. You may use the contact form to ask about access to,
          correction of, or deletion of your correspondence.
        </p>
      </div>
    </SlidePanel>
  </div>
</template>
