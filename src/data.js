/* Everything the site says about Wesley and his work, in one place.
 * Facts follow his résumé (December 2026). Work done by a team says so. */

export const EMAIL = 'wesleyclwuhoward@gmail.com'

// In public/. Replace the file to update it; the name stays the same.
export const RESUME = 'Wesley-Wu-Resume.pdf'

export const SOCIALS = [
  { name: 'GitHub', url: 'https://github.com/Wesleywu0407' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/wesley-wu-1b9900308' },
]

export const PROFILE = { name: 'Wesley Wu', role: 'software engineer' }

/* Every project has a page at #/work/<slug>.
 *   line        one or two sentences for the lists
 *   lead        the opening of its page
 *   won         an award: what, and where; `prize` is how the lists say it
 *   part, made, year        the facts under it
 *   steps       a short "how it works", drawn as a line of stages
 *   hard        the hard part, in a paragraph
 *   pointsTitle, points     what he did, or what it does
 *   shots       pictures or clips from public/, src relative to it. A `tall`
 *               one shares its row with a `wide` one; the others go in pairs */
export const PROJECTS = [
  {
    slug: 'veilcore',
    title: 'Veilcore',
    line: 'Five browser games you play with your hands and body, and a 3D owl you can talk to.',
    year: '2026',
    lead: 'Veilcore is a set of five live browser games you play with your hands and body. There is no headset, no controller and nothing to install. I develop it at NUAXION.',
    part: 'AI Solution Architect (Software Engineering)',
    made: 'JavaScript, Three.js, Azure OpenAI',
    won: ['2nd Place, Best Exhibition', 'UQ Reality Labs Exhibition\u00a02026, with the NUAXION\u00a0team'],
    prize: '2nd Place with the NUAXION team',
    steps: [
      ['You move or talk', 'That is the whole controller.'],
      ['The browser follows you', 'Tracking runs on your own device.'],
      ['The server passes it on', 'AI requests go through server-side APIs.'],
      ['Azure OpenAI answers', 'If it is down, local voice commands still work.'],
    ],
    hard: 'Hands are always moving. The hard part is not recognising a shape. It is deciding when a gesture starts and when it ends, so the game never fights the player.',
    pointsTitle: 'What I built',
    points: [
      'Olie, an interactive 3D owl. I integrated Azure OpenAI so players can talk to it.',
      'MITT, a baseball game with real-time gesture input, two-device multiplayer, English and Japanese menus, and optional AI analysis after each round.',
      'Live demonstrations: at the UQ Reality Labs Exhibition 2026, on a full LED wall at a NUAXION showcase, and at Global AI Nights with .NET Bootcamp, held at Microsoft Brisbane in November 2026, where I spoke for NUAXION.',
    ],
    shots: [
      { src: 'work/veilcore/reality-labs.webp', alt: 'Three people from the NUAXION team smiling. The one in the middle holds a trophy that reads 2026 UQRL Best Exhibition.', caption: 'With the NUAXION team at the UQ Reality Labs Exhibition 2026' },
      { src: 'work/veilcore/talk.webp', alt: 'Wesley standing beside a NUAXION banner and a large screen, speaking to a seated audience.', caption: 'Speaking at Global AI Nights with .NET Bootcamp' },
    ],
  },
  {
    slug: 'formosa-bauhaus',
    title: 'Formosa Bauhaus',
    line: 'A 3D clothing store you can walk through, with a fitting room. Built by a team of six.',
    year: '2026',
    lead: 'A 3D online clothing store with a virtual fitting room, built by a team of six.',
    part: 'Store environment, UI/UX and two 3D characters',
    made: 'React, TypeScript, Three.js, Blender',
    won: ['Winner, Smart Tech Award', 'UQ Illuminate 2026'],
    prize: 'Winner, Smart Tech Award',
    wonUrl: 'https://illuminate.uqcloud.net/winners',
    pointsTitle: 'What I did',
    points: [
      'Built the store environment in Blender.',
      'Designed the UI/UX and the mobile layouts.',
      'Created and rigged two 3D characters.',
      'Cut the garden tree model from about 130,000 to 52,000 triangles, 60% fewer, so browsers have less to draw.',
    ],
    shots: [
      { src: 'work/formosa-bauhaus/02-fitting-room.jpg', shape: 'wide', alt: 'The virtual fitting room: a 3D figure wearing a green jacket, with outfit controls beside it.', caption: 'The fitting room' },
      { src: 'work/formosa-bauhaus/05-mobile.jpg', shape: 'tall', alt: 'The store front shown on a phone screen.', caption: 'On a phone' },
      { src: 'work/formosa-bauhaus/04-garden.jpg', alt: 'A courtyard inside the store with clothing racks along the walls and a tree in the centre.', caption: 'The garden inside the store' },
      { src: 'work/formosa-bauhaus/03-character-studio.jpg', alt: 'A character screen titled Meet Steven, showing a 3D character standing with arms out.', caption: 'The character studio' },
      { src: 'work/formosa-bauhaus/award-team.webp', alt: 'Five of the team on stage in front of a blue screen, one of them holding the award certificate.', caption: 'Five of the six of us with the Smart Tech Award' },
      { src: 'work/formosa-bauhaus/00-store-front.webp', alt: 'The front of the 3D store seen from the street, with two shop windows and a character walking towards the door.', caption: 'The store front' },
    ],
  },
  {
    slug: 'club-velvet',
    title: 'Club Velvet',
    line: 'A party game a whole room joins by scanning a QR code. Built by a team of three.',
    year: '2026',
    lead: 'A party game for one big screen and a room full of phones. Hold to sneak past the bouncer, and let go before he turns around. Three of us built it at the Tanda AI Hackathon 2026.',
    part: 'Co-developer, in a team of three',
    made: 'TypeScript, WebSocket',
    pointsTitle: 'What it does',
    points: [
      'Players join from their own phones by scanning a QR code. There is nothing to install.',
      'Every phone stays in sync with one shared display.',
      'Claude, Anthropic’s AI model, plays the bouncer and roasts whoever gets caught.',
      'In a full test round with 50 simulated players, all 51 screens agreed on the result.',
    ],
    shots: [
      { src: 'work/club-velvet/round.mp4', poster: 'work/club-velvet/05-round.webp', video: true, alt: 'The big screen during a round: fifty pixel people creep along the street towards the door of Club Velvet, and freeze when the bouncer turns around.', caption: 'The big screen in a round with 50 simulated players' },
      { src: 'work/club-velvet/04-lobby.webp', alt: 'The lobby on the big screen: 50 people in line, a QR code to scan and a room code.', caption: 'The lobby: scan the code to get in line' },
    ],
  },
  {
    slug: 'hdre',
    title: 'HDRE',
    line: 'My R&D internship. I added features to a dashboard for Australian electricity market data, and redesigned its charts so dense data is easier to read.',
    year: '2026',
    lead: 'A research dashboard for Australia’s electricity market and renewable energy, built with Python and Streamlit. I worked on it as an R&D intern at HD Renewable Energy in June and July 2026.',
    part: 'Software Engineer Intern (R&D)',
    made: 'Python, Streamlit, Plotly',
    pointsTitle: 'What I did',
    points: [
      'Added features to an existing Python and Streamlit dashboard.',
      'Redesigned the Plotly charts and the page layout, so dense market data is easier to read and compare.',
      'Worked with the engineering team through technical planning and code review.',
    ],
    note: 'This is a private company project, so its code and data are not shown here.',
    shots: [
      { src: 'work/hdre/hdre-team.jpg', alt: 'A group of HDRE colleagues and interns standing together in front of the HDRE logo wall at the office.', caption: 'At the HDRE office' },
    ],
  },
  {
    slug: 'corox',
    title: 'COROX',
    line: 'My series of AI short films, planned in Blender and made with Higgsfield and Kling.',
    year: '2026',
    lead: 'COROX is my series of AI short films. I plan every shot in Blender first, then make it with Higgsfield and Kling.',
    made: 'Blender, Higgsfield AI, Kling',
    liveUrl: 'https://corox.vercel.app',
    liveLabel: 'Watch the films',
    shots: [
      { src: 'work/corox/00-star-keeper.mp4', poster: 'work/corox/00-star-keeper.webp', video: true, alt: 'A clip from The Star Keeper: a gecko in a space helmet reaches for a glowing star.', caption: 'From The Star Keeper' },
    ],
  },
  {
    slug: 'runespire',
    title: 'Runespire',
    line: 'Cast spells by tracing shapes in the air. Five of us built it in 48 hours at a hackathon.',
    year: '2026',
    lead: 'Draw the rune, cast the spell. Runespire is a browser game where the shape you trace in the air becomes the magic. Five of us built it in 48 hours at the UQ Computing Society Hackathon 2026.',
    part: 'Co-developer, in a team of five',
    made: 'JavaScript, MediaPipe',
    pointsTitle: 'What it does',
    points: [
      'Turns shapes traced in the air into spells.',
      'Plays alone, or in a shared room with everyone at their own screen.',
      'Went from an idea to a live demo inside the 48 hours.',
    ],
    note: 'A hackathon team project. The repository is not public.',
  },
  {
    slug: '2nd-games',
    title: '2nd Games',
    line: 'A 3D game in the browser: fly, fight, explore, and talk to the residents.',
    year: '2026',
    lead: 'A 3D game in the browser. From a lobby you step into themed rooms. The main one is a night city you fly through, where lantern-bearing residents carry on living between visits.',
    part: 'Solo developer',
    made: 'JavaScript, Three.js, Node.js, WebSocket, SQLite',
    pointsTitle: 'What it does',
    points: [
      'First-person flight and combat, with three weapons.',
      'Residents you can greet, help or attack, driven by one editable JSON file.',
      'Three modes: a solo story, a solo hunt, and split-screen for two players on one keyboard.',
      'An optional Node server that keeps the world going between visits. Every action carries an id, so a lost reply never counts twice.',
      'Co-op over a local network, with the server in charge.',
    ],
  },
]

export const EXPERIENCE = [
  {
    when: 'Sep 2026 to now',
    what: 'AI Solution Architect (Software Engineering)',
    where: 'NUAXION',
    did: [
      'I develop Veilcore, five live browser games you play with your hands and body, with JavaScript and Three.js.',
      'I integrated Azure OpenAI through server-side APIs, so players can talk to a 3D owl in the game.',
    ],
  },
  {
    when: 'Jun to Jul 2026',
    what: 'Software Engineer Intern (R&D)',
    where: 'HD Renewable Energy (HDRE)',
    did: [
      'I added features to a Python and Streamlit dashboard for Australian electricity market data.',
      'I redesigned its Plotly charts and took part in planning and code review.',
    ],
  },
]

// Each one says what it was for, and who it was with.
export const RECOGNITION = [
  {
    when: 'Nov 2026',
    what: 'Speaker, Global AI Nights with .NET Bootcamp',
    where: 'Held at Microsoft Brisbane',
    did: ['I presented Veilcore for NUAXION, with a live demo.'],
    photo: { src: 'work/veilcore/talk.webp', w: 840, h: 630, alt: 'Wesley standing beside a NUAXION banner and a large screen, speaking to a seated audience.' },
  },
  {
    when: '2026',
    what: '2nd Place, Best Exhibition',
    where: 'UQ Reality Labs Exhibition 2026',
    did: ['For Veilcore, with the NUAXION team.'],
    photo: { src: 'work/veilcore/reality-labs.webp', w: 1280, h: 960, alt: 'Wesley and two others from the NUAXION team smiling. The one in the middle holds a trophy that reads 2026 UQRL Best Exhibition.' },
  },
  {
    when: '2026',
    what: 'Winner, Smart Tech Award',
    where: 'UQ Illuminate 2026',
    did: ['For Formosa Bauhaus, built by a team of six.'],
    link: { label: 'See UQ’s winners page', href: 'https://illuminate.uqcloud.net/winners' },
    photo: { src: 'work/formosa-bauhaus/award-stage.webp', w: 1152, h: 864, alt: 'Wesley on stage holding the award certificate, under a screen that reads Congratulations to our Award Winners.' },
  },
]

export const EDUCATION = [
  { when: 'Feb 2025 to now', what: 'Master of Information Technology', where: 'The University of Queensland' },
  { when: '2019 to 2023', what: 'Bachelor of International Business', where: 'Ming Chuan University, Taiwan' },
]

// The same three lines as on his résumé.
export const SKILLS = [
  ['Languages', 'JavaScript, TypeScript, Python, SQL, Java'],
  ['Web and back end', 'React, Next.js, Node.js, REST APIs, WebSocket, PostgreSQL, SQLite, Git'],
  ['Graphics, AI and data', 'Three.js, WebGL, MediaPipe, Azure OpenAI, Streamlit, Plotly'],
]
