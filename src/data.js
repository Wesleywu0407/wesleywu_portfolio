export const EMAIL = 'wesleyclwuhoward@gmail.com'

export const SOCIALS = [
  { name: 'GitHub', url: 'https://github.com/Wesleywu0407' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/mingjuan-wu-1b9900308' },
]

// Single source of truth for the professional copy that appears in more than
// one place (hero, about, metadata). Keeping it here stops the three sections
// from drifting apart.
export const PROFILE = {
  name: 'Wesley Wu',
  role: 'software engineer',
  roleTitle: 'Software Engineer',
  // What he does, said plainly. It is the first thing read on the home page.
  doing: 'I build browser games you play with your hands and body.',
  summary:
    'My main work is Veilcore: five live games, with Azure OpenAI built in so players can talk to it. I develop it at NUAXION.',
  currently: 'AI Solution Architect (Software Engineering) @ NUAXION',
  studying: 'Master of IT — University of Queensland',
  location: 'Brisbane, Australia',
  openTo: 'Graduate / Junior Software Engineer roles',
}

// Résumé is intentionally absent: no PDF exists in this repository yet, and a
// dead download link is worse than no link. Drop a file in `public/` and set
// this to its path (e.g. '/wesley-wu-resume.pdf') to switch the action on.
export const RESUME_URL = null

export const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  // The section id stays #journey so the 3D character's scroll logic keeps
  // working; only the visible label changed to "Experience".
  { label: 'Experience', href: '#journey' },
  { label: 'Contact', href: '#contact' },
]

// Every project has a case-study page at #/work/<slug>.
//
// SCREENSHOTS: drop image files in `public/work/<slug>/` and list them in
// `gallery` as { src, alt, caption? }. `src` must start with `work/` — it is
// resolved against the Vite base URL so it keeps working under the GitHub Pages
// sub-path. An empty gallery renders nothing at all, so a project without
// images never shows a broken frame.
export const PROJECTS = [
  {
    slug: 'veilcore',
    title: 'Veilcore',
    serif: 'main work',
    desc: 'Five live browser games you play with your hands and body, with no headset, controller or install. Azure OpenAI is built in, so players can talk to it.',
    tags: 'JavaScript · Three.js · Azure OpenAI',
    year: '2026',
    kind: 'NUAXION',
    role: 'AI Solution Architect (Software Engineering)',
    focus: 'Games played with hands and body, with AI you can talk to',
    stack: 'JavaScript · Three.js · Azure OpenAI',
    liveUrl: null,
    sourceUrl: null,
    status: '2nd Place, Best Exhibition',
    gallery: [],
    detail: {
      overview:
        'Veilcore is a set of five live browser games you play with your hands and body, with no headset, controller or install. I develop it at NUAXION.',
      highlights: [
        'Hand and body tracking runs on the player’s own device.',
        'Integrated Azure OpenAI into Olie, an interactive 3D owl, so players can talk to it. Requests go through server-side APIs, and local voice commands still work when the AI is unavailable.',
        'Built MITT, a baseball game with real-time gesture input, two-device multiplayer, English and Japanese menus, and optional AI analysis after each round.',
        'Demonstrated to live audiences at the UQ Reality Labs Exhibition 2026, where it took 2nd Place for Best Exhibition, and on a full LED wall at a NUAXION showcase.',
        'Presented with a live demo at Global AI Nights with .NET Bootcamp, held at Microsoft Brisbane in November 2026, representing NUAXION.',
      ],
      stackDetail: 'JavaScript · Three.js · Azure OpenAI',
    },
  },
  {
    slug: 'formosa-bauhaus',
    title: 'Formosa Bauhaus',
    serif: '3D store',
    desc: 'A 3D online clothing store with a virtual fitting room, built by a team of six. I built the store environment, designed the interface and rigged two 3D characters.',
    tags: 'React · TypeScript · Three.js',
    year: '2026',
    kind: 'Team of Six',
    role: 'Store environment, UI/UX and 3D characters',
    focus: 'A clothing store you can walk through',
    stack: 'React · TypeScript · Three.js',
    liveUrl: null,
    sourceUrl: null,
    status: 'Smart Tech Award',
    gallery: [
      { src: 'work/formosa-bauhaus/02-fitting-room.jpg', alt: 'The virtual fitting room: a 3D figure wearing a green jacket, with outfit controls beside it.', caption: 'Virtual fitting room' },
      { src: 'work/formosa-bauhaus/04-garden.jpg', alt: 'A courtyard inside the store with clothing racks along the walls and a tree in the centre.', caption: 'Store environment' },
      { src: 'work/formosa-bauhaus/03-character-studio.jpg', alt: 'A character screen titled Meet Steven, showing a 3D character standing with arms out.', caption: 'Character studio' },
      { src: 'work/formosa-bauhaus/05-mobile.jpg', alt: 'The store front shown on a phone screen.', caption: 'Mobile layout' },
    ],
    detail: {
      overview:
        'A 3D online clothing store with a virtual fitting room, built with React, TypeScript and Three.js by a team of six. It won the Smart Tech Award at UQ Illuminate 2026.',
      highlights: [
        'Built the store environment in Blender.',
        'Designed the UI/UX and the mobile layouts.',
        'Created and rigged two 3D characters.',
        'Cut the garden tree model from about 130,000 to 52,000 triangles (60%) to reduce rendering load in the browser.',
      ],
      stackDetail: 'React · TypeScript · Three.js · Blender',
    },
  },
  {
    slug: 'club-velvet',
    title: 'Club Velvet',
    serif: 'party game',
    desc: 'A multiplayer game that players join by QR code, syncing their phones with one shared display. In a full test round with 50 simulated players, all 51 screens agreed on the result.',
    tags: 'Multiplayer · Real-Time Sync · Hackathon',
    year: '2026',
    kind: 'Team of Three',
    role: 'Co-developer (team of three)',
    focus: 'Many phones and one shared display, kept in sync',
    stack: 'Browser',
    liveUrl: null,
    sourceUrl: null,
    status: 'Tanda AI Hackathon 2026',
    gallery: [
      { src: 'work/club-velvet/02-projector-and-phones.jpg', alt: 'The final result on the projector screen, beside three phone screens showing each player their own result.', caption: 'Projector and phones' },
      { src: 'work/club-velvet/03-phone.png', alt: 'The game on a phone: a pixel-art scene above a large button labelled Hold to sneak.', caption: 'On a phone' },
    ],
    detail: {
      overview:
        'A multiplayer party game that players join by scanning a QR code, built by a team of three at the Tanda AI Hackathon 2026.',
      highlights: [
        'Players join from their own phones by scanning a QR code.',
        'Phones stay in sync with one shared display.',
        'In a full test round with 50 simulated players, all 51 screens agreed on the result.',
      ],
    },
  },
  {
    slug: 'hdre',
    title: 'HDRE',
    serif: 'internship',
    desc: 'As an R&D intern I added features to a Python and Streamlit dashboard for Australian electricity market data, and redesigned its Plotly charts so dense data is easier to read.',
    tags: 'Python · Streamlit · Plotly · Energy Data',
    year: '2026',
    kind: 'Professional Software Engineering',
    role: 'Software Engineer Intern (R&D)',
    focus: 'Research dashboard for energy-transition data',
    stack: 'Python · Streamlit · Plotly',
    liveUrl: null,
    sourceUrl: null,
    status: 'Private company project',
    gallery: [
      {
        src: 'work/hdre/hdre-team.jpg',
        alt: 'A group of HDRE colleagues and interns standing together in front of the HDRE logo wall at the office.',
        caption: 'At the HDRE office',
      },
    ],
    detail: {
      overview:
        "A research dashboard for Australia's renewable-energy transition and electricity market, built with Python and Streamlit. I worked on it as an R&D software engineering intern in June and July 2026, implementing features in an existing codebase and improving how dense energy data is presented.",
      highlights: [
        'Implemented dashboard features against an existing Python and Streamlit codebase.',
        'Improved how dense energy-market data is presented and navigated.',
        'Focused on interface clarity and on keeping new features maintainable.',
      ],
      stackDetail: 'Python · Streamlit · Plotly',
      note: 'This is a private company project. The repository is not public, and no confidential data, internal metrics or business outcomes are published here.',
    },
  },
  {
    slug: 'runespire',
    title: 'Runespire',
    serif: 'hackathon',
    desc: 'A browser game where players cast spells by tracing shapes in the air. Co-developed by a team of five in 48 hours at the UQ Computing Society Hackathon 2026.',
    tags: 'Browser Game · Hackathon',
    year: '2026',
    kind: 'Team of Five',
    role: 'Co-developer (team of five)',
    focus: 'Spells cast by tracing shapes in the air',
    stack: 'MediaPipe · Browser',
    liveUrl: null,
    sourceUrl: null,
    status: 'UQCS Hackathon 2026',
    gallery: [],
    detail: {
      overview:
        'Draw the rune, cast the spell. Runespire is a browser game you play with your hands: whatever shape you trace in the air becomes the magic. It plays single-player or with a room full of people at their screens together. I was a co-developer in a team of five; we built it in 48 hours at the UQ Computing Society Hackathon 2026.',
      highlights: [
        'Shapes traced in the air are turned into spells.',
        'Supports single-player and a shared-room mode.',
        'Designed, built and demoed within the 48-hour hackathon window.',
      ],
      stackDetail: 'MediaPipe (hand tracking) · Browser',
      note: 'Hackathon team project. The repository is not public.',
    },
  },
  {
    slug: 'corox',
    title: 'COROX',
    serif: 'short films',
    desc: 'My series of AI short films. I plan each film with Blender previs, then make it with Higgsfield AI and Kling.',
    tags: 'Blender · Higgsfield AI · Kling',
    year: '2026',
    kind: 'AI Short-Film Series',
    role: 'Solo',
    focus: 'Short films planned in 3D, made with AI video tools',
    stack: 'Blender · Higgsfield AI · Kling',
    liveUrl: 'https://corox.vercel.app',
    sourceUrl: null,
    status: 'Online',
    gallery: [
      { src: 'work/corox/01-home.jpg', alt: 'The COROX website home page: the COROX logo in white on a black background.', caption: 'The COROX website' },
    ],
    detail: {
      overview:
        'COROX is an AI short-film series. Each film is planned with Blender previs, then made with Higgsfield AI and Kling.',
      stackDetail: 'Blender previs · Higgsfield AI · Kling',
    },
  },
  {
    slug: '2nd-games',
    title: '2nd Games',
    serif: '3D game',
    desc: 'A browser-based 3D game with flight, combat, explorable environments, NPC interaction and multiple game modes.',
    tags: 'Three.js · JavaScript · Game Systems',
    year: '2026',
    kind: 'Browser-Based 3D Game',
    role: 'Solo Developer',
    focus: 'Flight, combat, exploration and game systems',
    stack: 'Three.js · JavaScript',
    liveUrl: null,
    sourceUrl: null,
    status: 'Solo project',
    gallery: [],
    detail: {
      overview:
        'A browser-based 3D game built with Three.js. From a lobby you step into themed rooms; the flagship is a first-person, flyable night city where lantern-bearing residents carry on living between sessions. It runs as a plain static site with no build step — a small Node server is optional and only adds persistence.',
      highlights: [
        'First-person flight and combat: take off, fly with WASD, rise and descend, switch between three weapons and cast.',
        'Several explorable rooms reached from a gallery lobby, each with its own environment and rules.',
        'NPC interaction — greet, help or attack residents — driven by an editable JSON file that acts as the design source of truth.',
        'Three game modes: Solo Story, Solo Hunt, and a split-screen Local Versus for two players on one keyboard.',
        'Optional Node server adding a persistent world on SQLite with a REST snapshot API; actions carry an id so a lost response never applies twice, and the client queues actions offline to replay on reconnect.',
        'LAN multiplayer over WebSocket: players appear to each other as lantern-bearers and can defend the same city together in a server-authoritative co-op siege.',
        'Settings panel with language (English / 繁體中文), audio, graphics quality and controls, saved per device.',
      ],
      stackDetail: 'Three.js · JavaScript (ES modules) · Node.js · WebSocket · SQLite',
    },
  },
  {
    slug: 'deep-q-network',
    title: 'Deep Q-Network',
    serif: 'agent',
    desc: 'A reinforcement-learning agent trained to make decisions in a simulated environment using PyTorch and Gymnasium.',
    tags: 'PyTorch · Gymnasium · Reinforcement Learning',
    year: '2025',
    kind: 'AI Engineering Project',
    role: 'Developer',
    focus: 'Agent training and decision-making',
    stack: 'PyTorch · Gymnasium',
    liveUrl: null,
    sourceUrl: null,
    status: 'Academic project',
    gallery: [],
    detail: {
      overview:
        'A reinforcement-learning agent trained to make decisions in a simulated environment, implemented with PyTorch and Gymnasium.',
      stackDetail: 'PyTorch · Gymnasium',
      note: 'University project. The repository is not public.',
    },
  },
  {
    slug: 'cheesehunter',
    title: 'CheeseHunter',
    serif: 'search',
    desc: 'A search-based planning agent using A*, uniform-cost search and a custom admissible heuristic.',
    tags: 'Python · A* · UCS · Heuristics',
    year: '2025',
    kind: 'Algorithms Project',
    role: 'Developer',
    focus: 'Search, planning and heuristic design',
    stack: 'Python · A* · UCS',
    liveUrl: null,
    sourceUrl: 'https://github.com/Wesleywu0407/aisearchreport',
    status: 'View source',
    gallery: [],
    detail: {
      overview:
        'A search-based planning agent that finds optimal routes through a grid environment using A* and uniform-cost search, guided by a custom admissible heuristic.',
      stackDetail: 'Python · A* · UCS · Heuristic design',
      note: 'University project. The repository is public.',
    },
  },
  {
    slug: 'star-command',
    title: 'Star Command',
    serif: 'turn-based',
    desc: 'A turn-based strategy game built in Java with an MVC architecture and Swing interface.',
    tags: 'Java · Swing · MVC · OOP',
    year: '2024',
    kind: 'Software Engineering Project',
    role: 'Developer',
    focus: 'MVC architecture and game logic',
    stack: 'Java · Swing',
    liveUrl: null,
    sourceUrl: null,
    status: 'Academic project',
    gallery: [],
    detail: {
      overview:
        'A turn-based strategy game written in Java, structured with an MVC architecture and a Swing interface.',
      stackDetail: 'Java · Swing · MVC · OOP',
      note: 'University project. The repository is not public.',
    },
  },
]

export const EXPERIENCE = [
  {
    when: 'Sep 2026 — Present',
    what: 'AI Solution Architect (Software Engineering)',
    where: 'NUAXION',
    desc: 'I develop Veilcore, five live browser games you play with your hands and body, and integrated Azure OpenAI through server-side APIs so players can talk to it.',
    now: true,
  },
  {
    when: 'Nov 2026',
    what: 'Speaker — Global AI Nights with .NET Bootcamp',
    where: 'Held at Microsoft Brisbane',
    desc: 'Represented NUAXION, presenting Veilcore with a live demo.',
  },
  {
    when: '2026',
    what: '2nd Place, Best Exhibition',
    where: 'UQ Reality Labs Exhibition 2026',
    desc: 'For Veilcore.',
  },
  {
    when: '2026',
    what: 'Smart Tech Award',
    where: 'UQ Illuminate 2026',
    desc: 'For Formosa Bauhaus, built by a team of six.',
  },
  {
    when: 'Jun — Jul 2026',
    what: 'Software Engineer Intern (R&D)',
    where: 'HD Renewable Energy (HDRE)',
    desc: 'Added features to a Python and Streamlit dashboard for Australian electricity market data, redesigned its Plotly charts, and worked with the engineering team through code review.',
  },
]

export const EDUCATION = [
  {
    when: 'Feb 2025 — Present',
    what: 'Master of Information Technology',
    where: 'University of Queensland, Brisbane',
    desc: 'Coursework across software engineering, databases, web application development, algorithms and artificial intelligence.',
    now: true,
  },
  {
    when: '2019 — 2023',
    what: 'Bachelor of International Business',
    where: 'Ming Chuan University, Taiwan',
    desc: 'Developed a foundation in product thinking, business analysis and understanding user needs.',
  },
]

// Full-stack engineering first; every entry is backed by a project in this
// portfolio or by one of the linked repositories.
export const SKILLS = [
  'React',
  'Next.js',
  'TypeScript',
  'JavaScript',
  'Python',
  'Node.js',
  'REST APIs',
  'Prisma',
  'SQL',
  'PostgreSQL',
  'SQLite',
  'Streamlit',
  'Three.js',
  'Azure OpenAI',
  'MediaPipe',
  'Java',
  'PyTorch',
  'Git',
]

export const MARQUEE_ITEMS = [
  'Software Engineering',
  'JavaScript',
  'TypeScript',
  'Python',
  'React',
  'Three.js',
  'Azure OpenAI',
  'Node.js',
  'REST APIs',
  'Databases',
  'Interactive Web',
]
