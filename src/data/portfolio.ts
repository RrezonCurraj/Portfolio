export interface CaseStudy {
  role: string;
  problem: string;
  approach: string;
  decisions: { title: string; body: string }[];
  stack: string;
  outcome: string;
  learnings: string;
}

export interface Project {
  slug: string;
  title: string;
  description: string;
  tech: string[];
  link: string;
  github: string;
  image: string;
  displayTitle?: string;
  category?: string;
  summary?: string;
  imageStyle?: "brand" | "website";
  featured?: boolean;
  metrics?: string[];
  caseStudy?: CaseStudy;
}

interface PortfolioData {
  personal: {
    name: string;
    role: string;
    tagline: string;
    bio: string;
    email: string;
    contactFormRecipient: string;
    github: string;
    linkedin: string;
  };
  about: { label: string; text: string }[];
  ticker: string[];
  skillGroups: { title: string; description: string; skills: string[] }[];
  projects: Project[];
  contributions: {
    project: string;
    repository: string;
    description: string;
    tech: string[];
    summary: string[];
    items: {
      number: number;
      title: string;
      description: string;
      status: string;
      link: string;
      proof: string;
    }[];
  }[];
  experience: {
    startDate: string;
    company: string;
    role: string;
    period: string;
    description: string;
  }[];
  education: {
    startDate: string;
    degree: string;
    institution: string;
    location: string;
    period: string;
    description: string;
  }[];
}

export const portfolioData: PortfolioData = {
  personal: {
    name: "Rrezon Curraj",
    role: "Creative Frontend Developer",
    tagline: "I Build Digital Experiences.",
    bio: "I build motion-rich, accessible web experiences with React and Next.js, combining strong visual design with production-ready frontend engineering.",
    email: "info@rrezon.dev",
    contactFormRecipient: "rrezoncurraj10@gmail.com",
    github: "https://github.com/RrezonCurraj",
    linkedin: "https://www.linkedin.com/in/rrezon/",
  },
  about: [
    {
      label: "Analyzing core directives...",
      text: "With a passion for design and code, I bridge the gap between aesthetics and functionality.",
    },
    {
      label: "Loading secondary protocols...",
      text: "I start every project with a clear goal: to create something that not only looks good but works perfectly.",
    },
    {
      label: "Executing idle routines...",
      text: "When I'm not coding, you can find me exploring new technologies, contributing to open source, or designing user interfaces that delight users.",
    },
  ],
  ticker: [
    "Available for work",
    "React",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Framer Motion",
    "Node.js",
    "Based in GMT+1",
    "Open to remote",
  ],
  skillGroups: [
    {
      title: "Core Expertise",
      description:
        "The tools I use to build responsive, production-ready interfaces.",
      skills: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    },
    {
      title: "Creative & Interaction",
      description:
        "Motion and visual craft that make digital products feel distinctive.",
      skills: [
        "GSAP",
        "Framer Motion",
        "Three.js",
        "Adobe Photoshop",
        "Adobe Illustrator",
      ],
    },
    {
      title: "Supporting Technologies",
      description:
        "Backend and delivery tools I use when a product needs more than the interface.",
      skills: [
        "Node.js",
        "Express.js",
        "REST APIs",
        "PostgreSQL",
        "Drizzle ORM",
      ],
    },
  ],
  projects: [
    {
      slug: "kosova-training-space",
      displayTitle: "Kosova Training",
      category: "Education platform · Design & development",
      summary:
        "A bilingual cybersecurity training platform with course discovery, verified enrollment, and student and organizer dashboards.",
      imageStyle: "website",
      featured: true,
      title: "Kosova Training Space",
      description:
        "A responsive Albanian and English platform for practical cybersecurity training. The site connects a four-module curriculum with email-verified enrollment, bank-transfer payment tracking, and dedicated student and organizer interfaces.",
      tech: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "PostgreSQL", "Resend"],
      link: "https://www.kosovotrainingspace.com/sq",
      github: "",
      image: "/projects/kosova-training-space.webp",
      metrics: ["Albanian + English", "Email-verified enrollment", "Student + organizer dashboards"],
      caseStudy: {
        role: "Interface design, full-stack development, bilingual content structure, and responsive implementation.",
        problem:
          "Kosova Training Space needed a clear way to explain its practical cybersecurity course and guide prospective students from exploring the curriculum to registering and tracking their enrollment.",
        approach:
          "I built a bilingual course website with a structured learning path, expandable curriculum modules, and an enrollment flow backed by persistent records. Separate student and organizer interfaces support the work that continues after registration.",
        decisions: [
          {
            title: "One experience in two languages",
            body: "Albanian and English routes share the same interface and structured content, keeping course information and enrollment guidance consistent across both languages.",
          },
          {
            title: "Verified enrollment with clear payment status",
            body: "Email verification precedes registration, while bank-transfer payments are confirmed manually by the organizer. Persistent enrollment records and retryable email delivery help recover interrupted submissions without treating an unsaved registration as successful.",
          },
          {
            title: "Dedicated student and organizer interfaces",
            body: "Student dashboard and organizer management screens separate course participation from the administrative work of reviewing enrollments, payments, and communication.",
          },
        ],
        stack:
          "Next.js App Router, React, TypeScript, Tailwind CSS, PostgreSQL, Resend email delivery, and Argon2id password hashing.",
        outcome:
          "The bilingual course website is live, with curriculum discovery and registration entry points. The codebase includes verified enrollment, payment management, and student and organizer dashboards.",
        learnings:
          "A course platform needs clear communication beyond its landing page: verification, payment status, and recovery paths are part of the student experience, while manual payment review needs a dedicated organizer workflow.",
      },
    },
    {
      slug: "fibo",
      displayTitle: "Fibo",
      category: "Brand studio · Design & development",
      summary:
        "A bilingual digital home for a strategic brand studio, with editorial typography and a spatial portfolio.",
      imageStyle: "website",
      featured: true,
      title: "Fibo - Strategic Brand Studio",
      description:
        "A bilingual, motion-led website for a strategic brand studio in Mexico. The experience combines editorial typography, interactive storytelling, and a spatial 3D portfolio while staying responsive and accessible.",
      tech: [
        "Next.js 15",
        "TypeScript",
        "Tailwind CSS",
        "next-intl",
        "GSAP",
        "Three.js",
      ],
      link: "https://somosfibo.com/es",
      github: "https://github.com/RrezonCurraj/-fibo-website",
      image: "/projects/fibo-feature.webp",
      metrics: [
        "Live bilingual client site",
        "3D WebGL gallery + motion system",
      ],
      caseStudy: {
        role: "Web design, frontend development, motion design, responsive implementation, and Spanish/English localization.",
        problem:
          "Fibo needed a website that expressed its brand identity and strategic process in both Spanish and English while making its publication work easy to explore.",
        approach:
          "The site uses Spanish-first localized routes, editorial sections, scroll-led storytelling, and a spatial portfolio gallery. The gallery has a static image-grid path for visitors who prefer reduced motion.",
        decisions: [
          {
            title: "Spanish-first routing",
            body: "next-intl keeps Spanish and English content in parallel message files. The default route leads to Spanish, while a locale control lets visitors switch to English.",
          },
          {
            title: "Load the 3D gallery when needed",
            body: "The WebGL gallery is a client-only dynamic import. A static grid preserves access to the publication links when reduced motion is preferred, avoiding a dependency on the 3D interaction for the content itself.",
          },
        ],
        stack:
          "Next.js App Router, TypeScript, Tailwind CSS, next-intl, GSAP, Framer Motion, and React Three Fiber.",
        outcome:
          "The bilingual website is live with localized content, responsive sections, a portfolio gallery, and contact and legal pages. No traffic or conversion figures are included here.",
        learnings:
          "The publication content remains available through a simpler presentation when the motion-heavy gallery is unsuitable.",
      },
    },
    {
      slug: "hireon",
      displayTitle: "Hireon",
      category: "Web application · Development",
      summary:
        "A resume analysis tool that turns a PDF into clear, actionable feedback for job seekers.",
      title: "Hireon - AI Resume Analyzer",
      description:
        "Hireon is a modern web application that democratizes access to professional resume feedback using cutting-edge AI technology. Job seekers can upload their PDF resumes and receive instant, comprehensive analysis powered by Claude 3.7 Sonnet.",
      tech: ["React", "TypeScript", "Tailwind CSS", "Claude 3.7", "Zustand"],
      link: "https://ai-resumerr.vercel.app",
      github: "https://github.com/RrezonCurraj/ai-resume",
      image: "/projects/hireon.webp",
      metrics: [
        "Solo build, end-to-end",
        "Claude 3.7 Sonnet integration",
        "Client-side PDF parsing",
      ],
      caseStudy: {
        role: "Solo. I handled design, frontend, AI integration, and deployment.",
        problem:
          "Most job seekers have no idea whether their CV will survive an ATS (Applicant Tracking System) filter. Professional review services cost between $50 and $200 per resume, so a lot of qualified candidates get silently rejected before a human ever sees their file.",
        approach:
          "I built a browser-based tool that parses the candidate's PDF on the client, extracts its text, and sends structured prompts to Claude 3.7 Sonnet for an ATS-aware review. Feedback comes back in categorized sections (formatting, keyword coverage, clarity, impact) so the user gets actionable edits instead of a generic score.",
        decisions: [
          {
            title: "Zustand over Redux / Context",
            body: "The app has a handful of cross-cutting pieces of state (uploaded file, parse result, analysis response, loading flags) and no server. Redux would be ceremony; prop-drilling through Context would re-render half the tree on every analysis update. Zustand gave me selector-based subscriptions in ~50 lines of boilerplate.",
          },
          {
            title: "Claude 3.7 Sonnet instead of a cheaper model",
            body: "Earlier Claude and GPT-3.5 class models produced generic 'make your resume stronger' feedback that felt worse than a Google search. Sonnet 3.7 was the first model I tested that consistently caught ATS-specific issues like missing keywords for the target role, odd column layouts, and inconsistent verb tenses.",
          },
          {
            title: "Parse the PDF in the browser",
            body: "Uploading the raw PDF to a server means handling storage, deletion, and privacy disclosures for a file that often contains a home address and phone number. Parsing client-side keeps the file on the user's machine. Only the extracted text goes to the model.",
          },
        ],
        stack:
          "React + TypeScript for the UI, Tailwind for styling, Zustand for state, pdf.js for in-browser PDF text extraction, Claude 3.7 Sonnet via the Anthropic API for the analysis step. Deployed on Vercel.",
        outcome:
          "I shipped it as a free tool. I used it on my own CV, and iterated on the prompts after watching where it gave weak feedback on real resumes from friends who tested it.",
        learnings:
          "Prompt design is the product. The difference between a 'meh' analyzer and a useful one was almost entirely in how I structured the system prompt and forced the model to return categorized, specific, rewrite-style suggestions instead of vague advice.",
      },
    },
    {
      slug: "ntsh-beli",
      displayTitle: "Ntsh Beli",
      category: "Product platform · Design & development",
      summary:
        "A product catalog and business website connecting electrical-product discovery with practical quote requests.",
      title: "Ntsh Beli - Electrical Distributor Platform",
      description:
        "A production marketing and product-catalog platform for an authorized electrical distributor in Kosovo. The Albanian-localized experience combines product discovery, installation projects, and quote and WhatsApp contact flows.",
      tech: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Tailwind CSS v4",
        "Drizzle ORM",
        "PostgreSQL",
      ],
      link: "https://ntshbeli.com/",
      github: "https://github.com/RrezonCurraj/Beli",
      image: "/projects/ntshbeli.webp",
      metrics: [
        "Searchable product catalog",
        "Quote + WhatsApp lead flows",
        "Admin + Drizzle/Postgres data layer",
      ],
      caseStudy: {
        role: "Website and catalog engineering, including product discovery, project galleries, and quote-request flows.",
        problem:
          "Ntsh Beli needed to show its electrical-product range and completed installations while giving professional buyers a direct way to request a quote for a specific item.",
        approach:
          "The Albanian site connects category, series, search, and product-detail pages to a quote dialog that carries product context. Visitors can also contact the team through WhatsApp, and project pages show installation photography.",
        decisions: [
          {
            title: "Separate product records from taxonomy",
            body: "Product records are read from Neon Postgres through Drizzle, while the category and series taxonomy remains in typed site data. React cache deduplicates product loading within a render.",
          },
          {
            title: "Keep quote failures visible",
            body: "The API validates quote submissions with Zod and reports email-delivery failures as errors, so the form does not claim a successful request when sending fails.",
          },
          {
            title: "Use project image folders",
            body: "Project galleries discover images from their server-side folders, so adding installation photos does not require editing the gallery component.",
          },
        ],
        stack:
          "Next.js 16, React 19, TypeScript, Tailwind CSS 4, Drizzle ORM, Neon Postgres, Zod, and Resend.",
        outcome:
          "The live site exposes product search, project pages, and product-aware quote and WhatsApp paths. The 70k+ figure on the business site describes the supplier range; it is not a count of searchable listings on this site.",
        learnings:
          "A product-aware contact path can connect catalog browsing to a practical sales inquiry without presenting the supplier's full range as indexed inventory.",
      },
    },
    {
      slug: "hypercast",
      displayTitle: "HyperCast",
      category: "Digital storefront · Development",
      summary:
        "A subscription storefront with clear pricing, a checkout interface, and serverless contact flows.",
      title: "HyperCast - Digital Subscription Platform",
      description:
        "A responsive digital-subscription storefront with pricing, a PayPal checkout interface, and serverless contact and email endpoints.",
      tech: ["React 18", "Tailwind CSS 4", "Vite", "PayPal", "Resend"],
      link: "https://hypercastt.vercel.app/",
      github:
        "https://github.com/RrezonCurraj/HyperCast-Digital-Subscription-Platform/tree/portfolio",
      image: "/projects/hypercast.webp",
      metrics: ["Component-driven architecture", "Resend-powered contact flow"],
      caseStudy: {
        role: "Storefront frontend and serverless email/contact endpoint implementation.",
        problem:
          "The storefront needed to explain subscription plans, collect a customer email, present checkout, and route support messages through a single responsive interface.",
        approach:
          "A React storefront presents plans and an order modal. The modal renders PayPal buttons, while Vercel functions handle order emails and support submissions. The support form uses reCAPTCHA before sending.",
        decisions: [
          {
            title: "Keep checkout steps in one modal",
            body: "The order interface moves from email entry to payment and a completion view, keeping plan context visible through the flow.",
          },
          {
            title: "Use serverless email routes",
            body: "Resend calls run in API functions rather than the browser. The support route verifies a reCAPTCHA token before sending its message.",
          },
        ],
        stack:
          "React 18, Vite, Tailwind CSS 4, React Router, PayPal Buttons, reCAPTCHA, and Vercel functions using Resend.",
        outcome:
          "The source includes pricing, checkout UI, and contact and email flows. A successful live payment or automatic fulfillment was not independently verified for this case study.",
        learnings:
          "Payment capture shown in the client is separate from server-side transaction verification; the case study does not present email delivery as proof of a verified purchase.",
      },
    },
    {
      slug: "maxi24",
      displayTitle: "Maxi24",
      category: "Business website · Development",
      summary:
        "A responsive corporate website that makes the company’s services and completed projects easy to explore.",
      title: "Maxi24 Corporate Website",
      description:
        "A responsive corporate portfolio for a Swiss construction company. Showcases craftsmanship through an interactive gallery and service overviews with a polished, mobile-first design.",
      tech: [
        "React 19",
        "Tailwind CSS",
        "Framer Motion",
        "Vite",
        "React Router v7",
      ],
      link: "https://www.maxi24gmbh.ch/",
      github: "https://github.com/RrezonCurraj/Maxi24-GmbH",
      image: "/projects/maxi.webp",
      metrics: ["Live production client site", "React 19 + Framer Motion"],
      caseStudy: {
        role: "Corporate website design and frontend development for Maxi24 GmbH.",
        problem:
          "The construction company needed a site that presents its services and lets prospective customers inspect completed work beyond a single homepage image.",
        approach:
          "The site combines service sections with project cards and dedicated project-detail routes. Each detail page pairs a description with a photo gallery and lightbox.",
        decisions: [
          {
            title: "Keep project details in one data source",
            body: "Titles, locations, descriptions, and gallery images are defined in a project data file and rendered by the same detail-page component.",
          },
          {
            title: "Support lightbox navigation",
            body: "The open gallery supports Escape and arrow-key navigation as well as visible previous, next, and close controls. The image thumbnails themselves still need keyboard-trigger review.",
          },
        ],
        stack:
          "React 19, Vite, Tailwind CSS, React Router 7, and Framer Motion.",
        outcome:
          "The corporate site is live with service information and project-detail galleries. No lead or performance figures are included here.",
        learnings:
          "A shared project-detail component makes it practical to expand the portfolio through structured content and image sets.",
      },
    },
  ],
  contributions: [
    {
      project: "Codenotch",
      repository: "https://github.com/vinzdg/codenotch",
      description:
        "An open-source macOS utility that keeps usage limits for AI coding tools visible at the edge of the screen. I contributed fixes across window geometry, local code signing, display selection, and regression coverage.",
      tech: ["Swift", "AppKit", "SwiftUI", "XCTest", "Shell", "GitHub Actions"],
      summary: [
        "2 pull requests merged upstream",
        "2 fixes shipped in v1.7.0",
        "1 feature shipped in v1.6.0",
      ],
      items: [
        {
          number: 59,
          title: "Keep the Settings control onscreen while dragging",
          description:
            "Fixed edge-clamping geometry so the only visible Settings handle cannot be dragged beyond the display bezel. Added regression coverage for every screen edge and secondary displays with non-zero origins.",
          status: "Shipped in v1.7.0",
          link: "https://github.com/vinzdg/codenotch/pull/59",
          proof: "43 additions · 4 files · 754 tests passed",
        },
        {
          number: 58,
          title: "Make local signing fall back safely",
          description:
            "Traced contributor build failures to orphaned Apple Development certificates and changed signing detection to require a valid identity. Added a shell regression suite and wired it into CI.",
          status: "Shipped in v1.7.0",
          link: "https://github.com/vinzdg/codenotch/pull/58",
          proof: "63 additions · 3 files · 753 tests passed",
        },
        {
          number: 28,
          title: "Allow the notch to stay on a chosen display",
          description:
            "Designed display pinning around persistent macOS display UUIDs, including active-display fallback and automatic return after reconnection. The maintainer reworked the patch to project conventions and shipped the behavior in Codenotch 1.6.0 with contributor credit.",
          status: "Shipped in v1.6.0",
          link: "https://github.com/vinzdg/codenotch/pull/28",
          proof: "178 additions · 8 files · 557 tests passed",
        },
      ],
    },
  ],
  experience: [
    {
      company: "Freelance",
      startDate: "2024-06",
      role: "Frontend Developer",
      period: "06.2024 - Present",
      description: `• Delivering pixel-perfect, responsive websites for small businesses, ensuring high conversion rates and optimal user experience.
• Translating Figma designs into clean, semantic code using React, Next.js, and Tailwind CSS.
• Managing the full client lifecycle from initial consultation and requirements gathering to deployment and maintenance.
• Optimizing site performance and accessibility to meet modern web standards.`,
    },
    {
      company: "Demiraj Concepts",
      startDate: "2022",
      role: "Web Developer and Graphic Designer",
      period: "2022 - 2026",
      description: `• Engineered custom web solutions using React and WordPress, delivering high-performance and SEO-optimized sites.
• Spearheaded end-to-end branding initiatives, creating cohesive visual identities and marketing assets.
• Translated complex client requirements into polished, functional digital products.`,
    },
    {
      company: "StarLabs",
      startDate: "2024-02",
      role: "Web Developer (Internship)",
      period: "02.2024 - 04.2024",
      description: `• Built and optimized full-stack web applications using the MERN stack (MongoDB, Express, React, Node.js).
• Partnered with UI/UX teams to implement responsive, pixel-perfect interfaces.
• Diagnosed and resolved critical production bugs to improve application stability.
• Implemented RESTful APIs to support scalable data handling.`,
    },
  ],
  education: [
    {
      degree:
        "Bachelor of Science (BSc) in Computer Science with Specialization in Software Design",
      startDate: "2019",
      institution: 'University of Prizren "Ukshin Hoti"',
      location: "Prizren, Kosovo",
      period: "2019 - 2025",
      description:
        '• Bachelor Thesis: "Cloud Computing Usage Costs and Optimization"\n• Officially recognized by the ZAB as equivalent to a German Bachelor’s degree.',
    },
    {
      degree: "Microsoft Azure Cloud",
      startDate: "2023-11",
      institution: "Cacttus Education",
      location: "Prizren, Kosovo",
      period: "11.2023 - 04.2024",
      description: "",
    },
    {
      degree: "iOS Developer",
      startDate: "2022-05",
      institution: "Rit Kosovo / Cactus Education",
      location: "Prishtina, Kosovo",
      period: "05.2022 - 11.2022",
      description: "",
    },
    {
      degree: "Graphic Designer",
      startDate: "2020-11",
      institution: "UnitedPixels",
      location: "Prishtina, Kosovo",
      period: "11.2020 - 02.2021",
      description: "",
    },
  ],
};

export const portfolioCopy = {
  loadingScreen: {
    label: "Loading portfolio",
    discipline: "Design & development",
    skip: "Skip intro",
    logo: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 13 35 38"><path fill="currentColor" fill-rule="evenodd" d="M16 13h20c8 0 13 5 13 13 0 6-3 10-8 12l10 13H40L29 39h-4v12h-9V13Zm9 8v10h10c3 0 5-2 5-5s-2-5-5-5H25Z"/></svg>',
  },
  navigation: [
    { id: "home", label: "Intro" },
    { id: "projects", label: "Work" },
    { id: "about", label: "About" },
    { id: "experience", label: "Experience" },
    { id: "contributions", label: "Open source" },
    { id: "contact", label: "Contact" },
  ],
  mobile: {
    navigation: [
      { id: "projects", label: "Work", members: ["home", "projects"] },
      { id: "about", label: "About", members: ["about", "skills", "experience", "education", "contributions"] },
      { id: "contact", label: "Contact", members: ["contact"] },
    ],
    background: [
      { id: "about", label: "About" },
      { id: "skills", label: "Toolkit" },
      { id: "experience", label: "Experience" },
      { id: "education", label: "Education & training" },
      { id: "contributions", label: "Open source" },
    ],
    menu: "Menu",
    work: "View work",
    project: "View project",
    contactPrompt: "Have a project? Let’s talk",
    about: "About",
    skills: "Toolkit",
    experience: "Experience",
    contributions: "Open source",
  },
  header: {
    contact: "Let’s talk",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menuClose: "Close",
    sections: "Sections",
    mobileSections: "Mobile sections",
    additionalNavigation: "Additional navigation",
    progress: "Page scroll progress",
    scroll: "Scroll to explore",
    commands: "Open command palette",
    home: "Back to home",
    resume: "Résumé view",
    portfolio: "Back to portfolio",
    lightTheme: "Switch to light mode",
    darkTheme: "Switch to dark mode",
  },
  hero: {
    availability: "Available for work",
    lines: ["Creative", "frontend", "developer"],
    work: "Selected work",
    cv: "Download CV",
    discipline: "Design & development",
    scroll: "Scroll to explore",
  },
  desktopPortfolio: {
    book: { href: "#projects", open: "Open project preview for", close: "Close and show the next project after", folio: "1" },
    letter: {
      eyebrow: "A note on craft",
      greeting: "On building for the web,",
      stamp: "Studio note",
      postmark: "Design & code",
      seal: "R",
      sealing: "From my desk",
      messages: [
        "Start with a clear goal. Give the layout room to breathe and use motion to guide the eye.",
        "Good design and solid engineering belong together. I want every interaction to feel intentional.",
      ],
      counter: "Note",
    },
    email: "Email",
  },
  mobilePortfolio: {
    badges: ["React", "Next.js", "TypeScript", "UI design", "Accessibility", "GSAP", "Creative coding", "Open source", "Tailwind CSS", "WebGL", "Motion design", "Frontend"],
    badgeHint: "Grab a badge and throw it",
    email: "Email",
  },
  projects: {
    number: "01",
    title: "Selected work",
    intro:
      "A few things I’ve designed and built. Each with its own story, and a careful eye for the details.",
    featured: "Featured project",
    carousel: {
      label: "Selected projects",
      previews: "Project previews",
      hint: "Scroll to explore · Use arrow keys to browse",
      viewProject: "View Project",
      viewSource: "View Source Code",
      visitWebsite: "Visit Website",
    },
    caseStudy: "Case study",
    live: "Live site",
    source: "Source",
  },
  about: {
    number: "02",
    title: "A little about me",
    heading: "Good design.\nSolid engineering.",
    cv: "More about my background",
    photoAlt: "Portrait of Rrezon Curraj",
    caption: "Rrezon Curraj / Design & code",
  },
  skills: { title: "My toolkit", intro: "The tools behind the work." },
  experience: {
    number: "03",
    title: "Along the way",
    intro: "Experience in design, development, and bringing ideas to life.",
    education: "Education & training",
    timelinePeriod: "2022 — Present",
    timelineLabel: "Career timeline",
    timelineHint: "Scroll to follow the journey · Use ← → to explore",
    educationTimelineTitle: "Design, development & cloud",
    educationTimelinePeriod: "2019 — 2025",
    educationTimelineLabel: "Education timeline",
    educationTimelineHint: "Scroll through education & training · Use ← → to explore",
  },
  contributions: {
    number: "04",
    title: "Built together",
    intro: "Contributing to the tools and communities I care about.",
    repository: "Repository",
    details: "Explore contributions",
    pullRequest: "View pull request",
    activity: {
      profile: "View activity on GitHub",
      loading: "Loading GitHub activity…",
      unavailable: "GitHub activity is temporarily unavailable. Explore my profile below.",
      palette: {
        light: ["#d4e6a0", "#a7c76d", "#7f9b47", "#53682d"],
        dark: ["#354526", "#607b3c", "#94b861", "#c9e58b"],
      },
    },
  },
  contact: {
    number: "05",
    title: "Get in touch",
    lines: ["Let’s build", "something good"],
    intro:
      "A project, an opportunity, or just a hello. I’d love to hear what you have in mind.",
    name: "Name",
    email: "Email",
    message: "Message",
    namePlaceholder: "Your name",
    emailPlaceholder: "you@example.com",
    messagePlaceholder: "Tell me a little about your project…",
    send: "Send message",
    sending: "Sending…",
    success: "Message received.",
    successNote: "Thanks for reaching out. I’ll get back to you soon.",
    another: "Send another message",
    direct: "Prefer email?",
    github: "GitHub",
    linkedin: "LinkedIn",
    backToTop: "Back to top",
    deliveryError: "Failed to send. Try emailing me directly.",
    networkError: "Network error. Try emailing directly.",
  },
  caseStudy: {
    label: "Project notes",
    back: "Back to work",
    live: "Visit website",
    source: "View source",
    contact: "Work with me",
    sections: [
      "The problem",
      "My role",
      "The approach",
      "Technical decisions",
      "The stack",
      "The outcome",
      "What I learned",
    ],
  },
  notFound: {
    code: "404",
    title: "Page not found",
    description:
      "The page you’re looking for isn’t here. Let’s get you back to the work.",
    back: "Back to home",
  },
} as const;
