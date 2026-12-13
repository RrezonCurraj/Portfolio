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

export type Client = { name: string; instagram: string };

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
    clients?: Client[];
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
    role: "Creative Developer & AI Engineer",
    tagline: "Interactive websites and AI tools.",
    bio: "I build interactive websites, AI-powered applications and automations that help businesses work smarter.",
    email: "info@rrezon.dev",
    contactFormRecipient: "rrezoncurraj10@gmail.com",
    github: "https://github.com/RrezonCurraj",
    linkedin: "https://www.linkedin.com/in/rrezon/",
  },
  about: [
    {
      label: "Design",
      text: "I’m based in Prizren, Kosovo. Managing social accounts and designing graphics taught me how much a brand can say with a single image. I bring that eye for detail to the websites I build.",
    },
    {
      label: "Development",
      text: "I design and develop with React, Next.js and TypeScript. For Fibo, I built a 3D gallery and a quieter grid so visitors who prefer less motion can browse the same work.",
    },
    {
      label: "AI and automation",
      text: "I use AI in my daily coding and design work. I also build it into products. In Hireon, I used Claude through Puter.js to turn a résumé and a job description into specific edits a candidate can make.",
    },
  ],
  ticker: [
    "Available for work",
    "React",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Claude API",
    "n8n",
    "Node.js",
    "Based in GMT+1",
    "Open to remote",
  ],
  skillGroups: [
    {
      title: "Frontend engineering",
      description:
        "The tools I use to build responsive, production-ready interfaces.",
      skills: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    },
    {
      title: "AI & automation",
      description: "Language model integrations and automated workflows.",
      skills: ["Claude API", "Gemini API", "n8n", "Puter.js", "Cloudflare Workers AI"],
    },
    {
      title: "Creative development",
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
      title: "Backend & infrastructure",
      description:
        "Backend and delivery tools I use when a product needs more than the interface.",
      skills: [
        "Node.js",
        "Express.js",
        "REST APIs",
        "PostgreSQL",
        "Drizzle ORM",
        "Docker",
        "Vercel",
      ],
    },
  ],
  projects: [
    {
      slug: "hireon",
      displayTitle: "Hireon",
      category: "AI résumé analyzer · Design & development",
      summary: "Job-specific résumé feedback in English and Albanian, powered by Claude through Puter.js.",
      title: "Hireon - AI Resume Analyzer",
      description: "Hireon compares a PDF résumé with a job description and suggests edits to structure, wording and keyword coverage in English or Albanian.",
      tech: ["React", "TypeScript", "Puter.js", "Claude", "Zustand"],
      link: "https://ai-resumerr.vercel.app",
      github: "https://github.com/RrezonCurraj/ai-resume",
      image: "/projects/hireon.webp",
      metrics: ["Solo build", "English and Albanian", "Model fallback"],
      caseStudy: {
        role: "I designed the interface, built the React application, integrated Claude through Puter.js and deployed Hireon.",
        problem: "A résumé can describe years of work and still leave out the skills a particular employer is looking for. Candidates need to know what to change before they apply.",
        approach: "I paired the candidate’s PDF with the target role and job description. Hireon uploads the PDF and its preview to Puter, then requests structured feedback that the interface can display alongside the résumé.",
        decisions: [
          {
            title: "Give each suggestion a place",
            body: "A structured response separates keyword coverage, content, structure and skills. Candidates can review one area at a time and see where a change would help.",
          },
          {
            title: "Support two languages",
            body: "I wrote instructions for feedback in English and Albanian. Both versions use the same review sections, so the interface works in either language.",
          },
          {
            title: "Recover from a failed request",
            body: "If the initial model request fails, Hireon tries another model through Puter.js. The interface can show an error if the review still cannot be completed.",
          },
        ],
        stack: "React, TypeScript, Tailwind CSS, Zustand, PDF.js and Claude through Puter.js.",
        outcome: "Job seekers can upload a résumé, add a job description and review specific edits in their preferred language.",
        learnings: "Designing the response format alongside the interface made it easier to turn a model’s review into a list of changes someone could act on.",
      },
    },
    {
      slug: "dispatch",
      displayTitle: "Dispatch",
      category: "Business automation · Interactive demo",
      summary: "An inbox demo that sorts sample requests, checks invoice details and drafts replies for review.",
      title: "Dispatch - AI Review Inbox",
      description: "Dispatch uses Cloudflare Workers AI to classify six fictional messages, extract invoice details and draft replies. Visitors can edit a draft, schedule a follow-up and download a calendar reminder. No email is sent.",
      tech: ["Next.js", "TypeScript", "React", "Cloudflare Workers AI"],
      link: "https://rrezon.dev/dispatch",
      github: "https://github.com/RrezonCurraj/Portfolio/blob/main/src/components/Dispatch.tsx",
      image: "/projects/dispatch.png",
      metrics: ["Six fictional messages", "Three request types", "Editable drafts"],
      caseStudy: {
        role: "I designed the dashboard, built the review flow and integrated Cloudflare Workers AI.",
        problem: "A sales inquiry, a booking issue and an invoice can land in the same inbox. Each needs a different response, and an incorrect invoice amount could be expensive.",
        approach: "I built a demo with six fictional messages. Open the print invoice and select Run AI to see the extracted fields alongside the original message. Review the draft, then mark the task complete or set a follow-up.",
        decisions: [
          {
            title: "Check the invoice fields",
            body: "The server compares the extracted invoice number, total and due date with the known values in the sample. If any field differs, the existing review stays intact.",
          },
          {
            title: "Keep edits private",
            body: "The browser sends only a sample ID. The server supplies the fictional email to the model, and the edited reply stays in the visitor’s tab.",
          },
          {
            title: "Leave the final decision to the reviewer",
            body: "A reviewer can edit and copy a reply, reopen a completed request or download a calendar reminder. Completing a review never sends an email.",
          },
        ],
        stack: "Next.js and TypeScript for the interface and server route, Cloudflare Workers AI for structured responses, and session storage for the review queue.",
        outcome: "Visitors can try the full review flow on a phone or desktop without connecting an inbox. The time estimate uses four minutes per completed review as an illustrative assumption.",
        learnings: "Testing the invoice examples showed why the amount, reference and due date need separate checks. A fluent draft alone cannot confirm those details.",
      },
    },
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
      period: "Jun 2024 – Present",
      description: `• Build multilingual websites and web apps for businesses using React, Next.js and TypeScript.
• Take projects from the initial brief through design, API integration, deployment and maintenance.
• Test responsive layouts, keyboard navigation and reduced-motion alternatives.`,
    },
    {
      company: "Freelance",
      startDate: "2022",
      role: "Social Media Manager & Graphic Designer",
      period: "2022 – Present",
      description: "Manage social media accounts and design graphics for clients’ posts.",
      clients: [
        { name: "Katalea Residence", instagram: "https://www.instagram.com/katalearesidence/" },
        { name: "Spitex Plus", instagram: "https://www.instagram.com/spitexplus/" },
        { name: "NTSH Beli", instagram: "https://www.instagram.com/ntshbeli" },
        { name: "Hidraulika", instagram: "https://www.instagram.com/hidraulika_/" },
        { name: "Demiraj Concepts", instagram: "https://www.instagram.com/demirajconcepts" },
      ],
    },
    {
      company: "Demiraj Concepts",
      startDate: "2022-09",
      role: "Web Developer & Graphic Designer (Freelance, part-time)",
      period: "Sep 2022 – Jan 2026",
      description: `• Delivered and maintained 10+ websites for Swiss clients using React and WordPress.
• Produced 50+ brand and motion assets and coordinated revisions between Switzerland and Kosovo.`,
    },
    {
      company: "StarLabs",
      startDate: "2024-02",
      role: "Web Developer Intern",
      period: "Feb 2024 – Apr 2024",
      description: `• Built React interfaces connected to Node.js, Express and MongoDB.
• Resolved 20+ frontend and API defects through reviewed pull requests.`,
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
    discipline: "Design, development & AI",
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
    lines: ["Creative", "Developer &", "AI Engineer"],
    work: "Selected work",
    cv: "Download CV",
    discipline: "Design, development & AI",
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
    badges: ["React", "Next.js", "TypeScript", "Claude API", "Accessibility", "GSAP", "Gemini API", "n8n", "Tailwind CSS", "WebGL", "Motion design", "Frontend"],
    badgeHint: "Grab a badge and throw it",
    email: "Email",
  },
  projects: {
    number: "01",
    title: "Selected work",
    intro:
      "Explore the decisions behind my AI tools, bilingual websites and interactive design work.",
    folder: {
      title: "Project archive",
      subtitle: "Design & development",
      wordmark: "RC",
      openLabel: "Open project folder",
      closeLabel: "Close project folder",
    },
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
    heading: "Design in motion.\nAI in practice.",
    cv: "More about my background",
    photoAlt: "Portrait of Rrezon Curraj",
    caption: "Rrezon Curraj / Design & code",
  },
  skills: {
    title: "My toolkit",
    intro: "The tools behind the work.",
    example: {
      label: "Example automation · n8n + Gemini",
      title: "From a quote request to a useful reply",
      request: "“Can you deliver 40 LED panels to Prishtina by Friday?”",
      description: "I could use n8n to pass the request to Gemini. It would pick out the quantity, destination and deadline, then draft a question about the missing panel size and wattage. A sales rep would review the reply before sending it.",
    },
  },
  experience: {
    number: "03",
    title: "Along the way",
    intro: "From managing social media and designing brand graphics to developing web applications.",
    timelineTitle: "Work experience",
    clients: "Selected clients",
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

export const assistantCopy = {
  name: "Ask Rrezon",
  label: "Portfolio assistant",
  title: "What would you like to know?",
  welcome: "Explore Rrezon’s work, see how he could help your team or draft a message together.",
  suggestions: [
    {
      question: "What AI features has Rrezon built?",
      answer: "Hireon compares a résumé with a job description using Claude through Puter.js. Dispatch sorts sample emails, checks invoice details and drafts replies. Ask Rrezon can answer questions about both projects and help you prepare an inquiry.",
    },
    {
      question: "Which projects should I see first?",
      answer: "Start with Hireon for AI integration, or Fibo for creative development. Fibo is a Spanish and English website for a Mexican design studio. Its 3D gallery has a grid alternative for visitors who prefer less motion.",
    },
    {
      question: "Can he help with my business?",
      answer: "Rrezon builds websites, product catalogs and automations. For NTSH Beli he connected an electrical products catalog to quote requests. He also manages social media and designs graphics for freelance clients. Share your project goals to start a conversation.",
    },
    {
      question: "What experience would he bring to our team?",
      answer: "Rrezon has built React and Next.js sites independently since June 2024. He delivered and maintained more than ten websites for Swiss clients with Demiraj Concepts. His open source work includes fixes and regression tests for Codenotch on macOS.",
    },
  ],
  followUp: {
    question: "What happens if the model fails?",
    answer: "In Hireon, a failed analysis request triggers another attempt with a different model through Puter.js. If that fails too, the app can show an error so the candidate knows the review didn’t finish.",
  },
  saved: "Saved answer · English",
  offline: "Live replies are unavailable. This is a saved English answer.",
  skills: "Rrezon builds interfaces with React, Next.js and TypeScript. For AI and automation, he has used the Claude API, Gemini API, n8n and Puter.js. His creative toolkit includes GSAP, Three.js, Photoshop and Illustrator.",
  social: "Since 2022, Rrezon has freelanced in social media management and graphic design. Selected clients include Katalea Residence, Spitex Plus, NTSH Beli, Hidraulika and Demiraj Concepts.",
  pricing: "Rrezon handles availability, estimates and timelines directly. Describe the role or project in the contact form so he can respond to your specific needs.",
  unavailable: "Live replies are unavailable. Try a saved question below or contact Rrezon directly.",
  limited: "The conversation limit has been reached. Saved answers and contact options are still available.",
  draftUnavailable: "Live drafting is unavailable. Here’s an editable English template.",
  contact: "Contact Rrezon",
  email: "Email",
  cv: "CV",
  projects: "Projects",
  clear: "Clear chat",
  close: "Close assistant",
  placeholder: "Ask in any language…",
  send: "Send question",
  thinking: "Thinking…",
  privacy: "Chat clears on refresh. Cloudflare processes live requests. Leave private details for the contact form.",
  draft: "Draft a message",
  edit: "Review draft",
  draftHint: "Only this text goes to the contact form. You’ll decide when to send it.",
  draftLabel: "Your message to Rrezon",
  continue: "Continue to contact form",
  back: "Back to chat",
  conflict: "There’s already a message in the form. Which version would you like to use?",
  keep: "Keep existing message",
  replace: "Use reviewed draft",
  long: "Shorten your message to fit the contact form.",
  roleDraft: "Hi Rrezon,\n\nI’m reaching out about a role on our team. Your work with React, Next.js and AI integrations caught my eye. Would you be open to a conversation about the role and what you’d like to work on next?",
  projectDraft: "Hi Rrezon,\n\nI’d like to discuss a project with you. Could we set up a short call to go over the scope, timeline and budget?",
  related: (project: string) => `Hi Rrezon,\n\nI saw your work on ${project} and I’d like to explore something similar. Could we discuss the scope, timeline and budget for my project?`,
} as const;

export const cvData = {
  location: "Prizren, Kosovo",
  phone: "+383 49 517 192",
  email: portfolioData.personal.contactFormRecipient,
  website: "https://rrezon.dev/",
  education: "BSc in Computer Science, Specialization in Software Design",
  technicalSkills: [
    "TypeScript", "JavaScript", "React", "Next.js", "HTML5", "CSS3", "Tailwind CSS",
    "Zustand", "next-intl", "Node.js", "Express.js", "REST APIs", "PostgreSQL",
    "Drizzle ORM", "MongoDB", "Appwrite", "Zod", "Git", "GitHub Actions", "Docker",
    "Vercel", "GSAP", "Framer Motion", "React Three Fiber", "Accessibility",
  ],
  roles: [
    {
      company: "Freelance", start: "2024-06", employer: "Self-employed",
      location: "Prizren, Kosovo - Remote", title: "Independent Frontend Developer",
      bullets: [
        "Deliver React and Next.js projects from discovery through deployment, including responsive UI, API integration, client feedback and maintenance.",
        "Build accessible, multilingual interfaces and reusable components for small businesses.",
      ],
    },
    {
      company: "Freelance", start: "2022", employer: "Freelance",
      title: "Social Media Manager & Graphic Designer",
      bullets: ["Manage social media accounts and design graphics for client posts."],
    },
    {
      company: "Demiraj Concepts", start: "2022-09", location: "Biel-Bienne, Switzerland",
      title: "Web Developer & Graphic Designer (Freelance / Part-time)",
      bullets: [
        "Delivered and maintained 10+ Swiss client websites from brief to launch, translating brand systems into responsive interfaces and reusable components.",
        "Coordinated timelines and revisions between Switzerland and Kosovo and produced 50+ brand and motion assets.",
      ],
    },
    {
      company: "StarLabs", start: "2024-02", location: "Prishtina, Kosovo",
      title: "Web Developer Intern",
      bullets: [
        "Shipped React interfaces connected to Node.js, Express.js and MongoDB under senior-engineer code review.",
        "Resolved 20+ frontend and API defects and delivered fixes through reviewed Git pull requests.",
      ],
    },
  ],
  contribution: {
    detail: "(1k+ GitHub stars) | Open-Source Contributor", period: "Sep 2026",
    stack: "Swift, XCTest, Bash, GitHub Actions, macOS",
    bullets: [
      "Fixed window positioning so the settings handle stays visible on all four screen edges and secondary displays. Added regression tests for each placement.",
      "Fixed local development signing checks to require a valid code-signing identity. Added a shell test and a continuous integration check to catch regressions.",
    ],
  },
  projects: [
    {
      slug: "hireon", name: "Hireon - AI Resume Analyzer", period: "Jun 2025 - Nov 2025",
      stack: "React, TypeScript, Tailwind CSS, Zustand, Puter.js, Claude 3.7 Sonnet, Docker",
      bullets: [
        "Integrated Claude through Puter.js to compare a PDF résumé with a job description and suggest edits to structure, wording and keyword coverage in English or Albanian.",
        "Added a fallback model for failed analysis requests and built reusable components to display feedback by category.",
      ],
    },
    {
      slug: "fibo", name: "Fibo - Strategic Brand Studio Website", period: "2026",
      stack: "Next.js, React, TypeScript, next-intl, GSAP, React Three Fiber",
      bullets: [
        "Designed a responsive site for a Mexican brand studio with localized routes in Spanish and English.",
        "Built an interactive WebGL gallery with a grid alternative for visitors who prefer reduced motion.",
      ],
    },
    {
      slug: "ask-rrezon", name: "Ask Rrezon - AI Portfolio Assistant", period: "2026",
      stack: "Next.js, React, TypeScript, Cloudflare Workers AI",
      bullets: [
        "Integrated Cloudflare Workers AI to answer questions in the visitor’s language using public portfolio data. Kept conversation history across project pages for the current visit.",
        "Added editable inquiry drafts that visitors can review and transfer to the contact form before sending.",
      ],
    },
  ],
  training: "iOS Developer Programme, Graphic Designer Programme",
  azure: "AZ-900, AZ-104, AZ-305, AZ-700",
  languages: "Albanian (native), English (C1), German (A2, currently studying B1)",
  recognition: "ZAB comparability to a German bachelor's degree.",
  availability: "Open to remote work and relocation.",
};
