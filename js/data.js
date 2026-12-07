/* ------------------------------------------------------------------
   EDIT ME — portfolio content. Everything on the page that is a list
   (skills, experience, projects, education, certifications) lives here.

   Project photos: each `gallery` item has a local `src` (put the file in
   that path) and an optional `remote` fallback (your old portfolio site).
   If neither loads, a captioned placeholder tile is shown.
------------------------------------------------------------------- */
const OLD = "https://anandhm.netlify.app/project/";
const gal = (dir, items) => items.map(([file, cap, remote]) => ({ src: `assets/projects/${dir}/${file}`, remote: OLD + (remote || file), cap }));

window.DATA = {
  roles: ["Backend Developer", "AI Agent Developer"],

  experience: [{
    role: "Backend Developer",
    org: "Tata Consultancy Services (TCS)",
    place: "Chennai, India",
    period: "13 Feb 2025 – Present",
    current: true,
    primary: "Primary role: building REST APIs with Java and Spring Boot",
    points: [
      "Design, develop and maintain REST APIs and backend services using Java and Spring Boot in a microservices-oriented environment.",
      "Integrate services with PostgreSQL and support API integration across backend application functionality.",
      "Contribute to AI agent development and agentic workflows for software engineering and automation use cases.",
      "Develop a Playwright Orchestrator Agent to streamline API automation test creation and reduce manual code-writing effort.",
      "Collaborate with team members on implementation, testing, debugging and delivery."
    ],
    tags: ["Java", "Spring Boot", "REST APIs", "Microservices", "PostgreSQL", "AI Agents", "Playwright", "TypeScript", "Cucumber", "MCP"]
  }],

  skills: [
    { title: "Programming Languages", icon: "code", items: ["Java", "Python", "SQL", "JavaScript"] },
    { title: "Backend Engineering", icon: "server", items: ["Spring Boot", "Microservices", "REST API Development", "Backend Applications"] },
    { title: "Databases", icon: "database", items: ["PostgreSQL", "MySQL"] },
    { title: "AI & Automation", icon: "bot", ai: true, items: ["Agentic AI", "AI Agent Development", "Playwright", "TypeScript", "Cucumber", "MCP", "AI-assisted Development"] },
    { title: "Web & Frameworks", icon: "layout", items: ["HTML", "CSS", "JavaScript", "PHP", "Laravel"] },
    { title: "Cloud & Dev Tools", icon: "cloud", items: ["Microsoft Azure", "Git", "GitHub", "GitHub Copilot"] }
  ],

  orbit: ["Java", "Spring Boot", "PostgreSQL", "AI Agents", "Playwright", "TypeScript", "MCP", "Python", "Azure"],

  projects: [
    {
      id: "spring-api",
      featured: "api",
      title: "Spring Boot REST API Development",
      cat: "Backend Engineering · Primary role at TCS",
      badges: ["Primary role", "At TCS"],
      desc: "Designing, building and maintaining REST APIs with Java and Spring Boot in a microservices-oriented environment, integrated with PostgreSQL. This is the core of my day-to-day work as a Backend Developer at TCS.",
      highlights: [
        "Build and maintain REST APIs and backend services with Java and Spring Boot.",
        "Work within a microservices architecture and integrate services with PostgreSQL.",
        "Implement, test, debug and deliver features together with the team.",
        "The same backend foundation supports my AI agent and automation work."
      ],
      tech: ["Java", "Spring Boot", "REST APIs", "Microservices", "PostgreSQL"],
      note: "Described at a high level only. Internal code, APIs, architecture and data are confidential and are not shown. The code sample on the card is a generic illustration."
    },
    {
      id: "playwright-agent",
      featured: "agent",
      title: "Playwright Orchestrator Agent",
      cat: "AI Agent Development · Automation Engineering",
      badges: ["Key contribution", "At TCS"],
      desc: "Developing an AI-powered Playwright Orchestrator Agent to streamline API automation code generation and reduce repetitive manual coding effort. The solution focuses on coordinating AI-assisted automation workflows and improving developer productivity.",
      highlights: [
        "Coordinates AI-assisted workflows for API automation code generation.",
        "Targets less repetitive, manual test-code writing for engineers.",
        "Built around Playwright, TypeScript and Cucumber, with MCP-based agent tooling."
      ],
      tech: ["Playwright", "TypeScript", "Cucumber", "AI Agents", "MCP"],
      note: "Described at a high level only. Internal code, APIs, architecture and data are confidential and are not shown."
    },
    {
      id: "inisai",
      featured: "inisai",
      title: "InIsai — Music Player PWA",
      cat: "Personal Project · Full-Stack Development",
      badges: ["Live on Vercel", "Personal product"],
      desc: "A modern, installable music-player progressive web app focused on music discovery, personalised libraries and a seamless listening experience across desktop and mobile. Built and shipped end-to-end as a personal product.",
      highlights: [
        "Sign-in with user-specific data (Supabase auth) and a guest mode kept separate from cloud accounts.",
        "Personal library: playlists, liked songs and listening history stored in Supabase PostgreSQL.",
        "Search and discovery, playback queue management, and on-device local music import via IndexedDB.",
        "Synced lyrics, dark / light / system themes, and an installable responsive PWA with offline support.",
        "Actively evolving: new features and fixes ship regularly."
      ],
      tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Zustand", "Supabase", "PostgreSQL", "Framer Motion", "Web Audio API", "PWA", "Vercel"],
      links: [["Live site", "inisaiLive"], ["Source on GitHub", "inisaiRepo"]],
      gallery: [
        { src: "assets/img/inisai-home.webp", cap: "Home: personalised shelves and quick picks" },
        { src: "assets/img/inisai-discover.webp", cap: "Official collections and trending" },
        { src: "assets/img/inisai-artists.webp", cap: "Artist and new-release shelves" },
        { src: "assets/img/inisai-player.webp", cap: "Now playing with waveform visualizer" },
        { src: "assets/img/inisai-mobile2.webp", cap: "Mobile layout, light theme" }
      ]
    },
    {
      id: "skillswap",
      featured: "skillswap",
      title: "Skill Swap",
      cat: "Academic Project · Web Application",
      when: "Dec 2023 – Apr 2024",
      glyph: "SS", hue: [200, 270],
      desc: "Developed a user-friendly platform connecting individuals with experienced creators for personalized consultations, fostering skill enhancement, career development and collaborative learning in a supportive community.",
      highlights: [
        "User module: dashboard, messaging with creators, expert search and meeting booking, resource downloads, feedback, booking history, announcements and profile management.",
        "Creator module: dashboard, messaging with users, resource uploads, meeting-link management, report review and profile management.",
        "Admin module: platform dashboard, creator approval, oversight of users, creators and bookings, resource and feedback review, announcements and creator reports.",
        "Developed over about five months, December 2023 to April 2024."
      ],
      tech: ["HTML", "CSS", "JavaScript", "PHP", "Laravel", "MySQL"],
      gallery: gal("skillswap", [
        ["find.jpg", "User dashboard: find experts"],
        ["chatting.jpg", "Direct communication with creators"],
        ["creator.png", "Creator dashboard"],
        ["booking.png", "Resource sharing"],
        ["adminda.png", "Admin dashboard"],
        ["ann.png", "Creator approval"],
        ["all.png", "Feedback review"]
      ])
    },
    {
      id: "bonafide",
      featured: "bonafide",
      title: "Online Bonafide Certificate Generation System",
      cat: "Academic Project · Web Application",
      glyph: "BC", hue: [20, 340],
      desc: "Developed a web application for acquiring bonafide certificates and education-loan documentation, leveraging client-server architecture for efficient file management and streamlined processing.",
      highlights: [
        "Student module: registration with personal and academic details, secure login with roll number and password, bonafide applications with status tracking.",
        "Staff module: dashboard with pending and approved requests, request statistics, applicant details and approval.",
        "HOD module: dashboard for the final decision on bonafide requests.",
        "Once approved, the student can view the generated bonafide certificate. Responsive Bootstrap-based interface."
      ],
      tech: ["HTML", "CSS", "JavaScript", "Bootstrap", "PHP", "MySQL"],
      gallery: [
        ["bf-modules.png", "Modules overview", "Screenshot (394).png"],
        ["bf-register.png", "Student registration and application form", "Screenshot (393).png"],
        ["bf-login.png", "Student login", "Screenshot (387).png"],
        ["bf-status.png", "View application status", "Screenshot (395).png"],
        ["bf-staff.png", "Staff panel", "Screenshot (389).png"],
        ["bf-hod.png", "HOD panel", "Screenshot (390).png"],
        ["bf-certificate.png", "Generated bonafide certificate", "Screenshot (391).png"]
      ].map(([f, cap, r]) => ({ src: `assets/projects/bonafide/${f}`, remote: OLD + encodeURI(r), cap }))
    }
  ],

  education: [
    { degree: "Master of Computer Applications (MCA)", school: "Thiagarajar College of Engineering", years: "2022 – 2024" },
    { degree: "Bachelor of Computer Applications (BCA)", school: "The American College", years: "2019 – 2022" }
  ],

  // Edit the exact official titles / add issuer, date or link later.
  certifications: [
    { title: "GH-300", sub: "" },
    { title: "Claude Certified Developer Foundation", sub: "" }
  ]
};
