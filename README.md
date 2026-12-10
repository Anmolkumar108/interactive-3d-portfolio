<div align="center">

# FUTUREVERSE — Interactive 3D Developer Portfolio

**Explore Anmol Kumar's interactive 3D developer studio in the browser — walk freely, inspect holographic stations, pick up the Education book from the shelf, sit at a triple-monitor workstation, and listen to built-in coding music.**

🔗 **Live Portfolio**: [https://interactive-3d-portfolio-ten.vercel.app/](https://interactive-3d-portfolio-ten.vercel.app/)

![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=0B1120)
![Three.js](https://img.shields.io/badge/Three.js-R3F-00D4FF?style=for-the-badge&logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3.15-88CE02?style=for-the-badge&logo=greensock&logoColor=0B1120)
![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)

</div>

---

## About The Project

**FUTUREVERSE** transforms a traditional developer portfolio into an immersive **3D developer workspace** built for **Anmol Kumar** (*Aspiring Full-Stack Developer & Second-Year BCA Student from Bihar, India*).

Visitors start outside a modern studio entrance (`Press E to Enter`), step inside through an animated sliding glass door, and navigate eight interactive stations either manually, via clickable 3D room objects, through natural-language commands, or using the bottom navigation dock.

---

## Key Features

### Interactive 3D Studio Zones
| Zone | 3D Station | Portfolio Content |
| :--- | :--- | :--- |
| **Home** | Floating Welcome Hologram | Hero intro, profile portrait lightbox, focus stack & quick profile stats |
| **About** | Wall Portrait & Developer ID Card | Personal narrative, technical journey, career goals & interactive overview cards |
| **Education** | Architectural Bookcase | Character walks up, picks up the holographic book, and opens a dual-page chapter reader (**BCA – AKU**, **ADCA**, **BSEB Class 12th & 10th**) |
| **Skills** | Four Back-Wall Holo Panels | **Programming Languages** (Python, C), **Web Technologies** (HTML, CSS), **Development Tools** (Git, GitHub, VS Code, Expo Go) & **Currently Learning** (Full Stack Web Dev, Basic Cybersecurity) |
| **Projects** | Right-Wall Display Array | Five clickable displays (**StudyMate AI**, **KisanSetu**, **Sanskari AI Assistant**, **Calculator App**, **FUTUREVERSE**) opening dedicated single-project views or the full gallery |
| **Achievements** | Illuminated Showcase Cabinet | Dual participation pedestals (**HackSphere 2.0 2K26** & **HackSphere 2K25**) with **Certificate of Participation** previews |
| **Certificates** | Left-Wall Glass Frame Gallery | Eight individual clickable frames (**HackSphere 2.0**, **HackSphere 2K25**, **Cybersecurity Finance**, **Full Stack Development**, **ADCA**, **Generative AI Literacy**, **Python Developer Certification — freeCodeCamp**, **Deloitte Technology Job Simulation — Forage**) with zoomable (`100%–250%`) previews |
| **Contact** | Communication Terminal | Verified GitHub, LinkedIn & LeetCode links, validated client-side inquiry composer & Resume status |

### Studio Immersion & Controls
- **Articulated 3D Character & Smart Waypoints**: Collision-free AABB navigation graph (`navigationMap.js`), smooth walking/running stride, ergonomic desk seating, keyboard typing animation, and bookshelf book-pickup choreography (`DeveloperAvatar.jsx`).
- **Triple-Monitor Workstation (`Sit at Desk`)**: Interactive **Desktop OS Overlay** (`DesktopOSOverlay.jsx`) displaying About Me, Projects, and a full Developer Dashboard—while still allowing **free 360° mouse orbit and zoom** around the room (`CameraDirector.jsx`).
- **Built-In Coding Music Engine**: Browser-native Web Audio API synthesizer (`studioAudio.js`) with three switchable studio tracks (**Cyber Focus**, **Midnight Grind**, **Deep Work**) and animated equalizer controls—no external audio dependencies.
- **Studio Lighting Control**: Functional `LIGHTS ON` / `LIGHTS OFF` toggle smoothly transitioning studio spotlights, ambient fill, and neon strips.
- **Command Bar & Responsive Touch UI**: Type natural-language commands (e.g., *"Take me to Projects"*, *"KisanSetu"*, *"HackSphere"*, *"Sit at Desk"*) or explore on mobile with the on-screen touch D-pad.

---

## Controls Reference

| Input | Action |
| :--- | :--- |
| **`E` / Click Door** | Enter the studio from outside |
| **`W A S D` / Arrow Keys** | Walk around the studio |
| **`Shift` + Move** | Run across the room |
| **Mouse Drag / Scroll** | Orbit 360° & zoom smoothly (also active while seated at the desk) |
| **Click Object / `E`** | Inspect hovered 3D station, individual project, or certificate |
| **`R`** | Reset camera behind character |
| **`ESC`** | Close active panel or Desktop OS overlay |

---

## Tech Stack

- **Core**: React 19, Vite 8
- **3D Graphics & Animation**: Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`), GSAP
- **Styling & UI**: Tailwind CSS v4, Glassmorphism HUD & Canvas Procedural Textures
- **Audio**: Native Web Audio API (`StudioAudioEngine`)

---

## Project Structure

```text
interactive-3d-portfolio/
├── public/
│   ├── favicon.svg                   # Custom neon hexagonal AK / FUTUREVERSE browser icon
│   ├── certificates/
│   │   ├── deloitte-technology-simulation.pdf
│   │   └── freecodecamp-python.pdf
│   └── images/
│       ├── anmol-profile.jpg         # Developer portrait used in Home, About & 3D Wall Frame
│       ├── cert-deloitte.png         # Deloitte Technology Job Simulation preview
│       └── cert-python.png           # freeCodeCamp Python Developer Certification preview
├── api/
│   └── contact.js                    # Vercel serverless Gmail SMTP handler (/api/contact)
├── src/
│   ├── components/
│   │   ├── desktop/                  # Triple-monitor Desktop OS overlay
│   │   ├── hud/                      # Top HUD, music/light toggles, command bar & bottom nav
│   │   ├── panels/                   # Section modals, Open Book Education UI, Zoomable Certificates
│   │   └── ui/                       # Reusable GlassCard, NeonButton, SectionBadge, GoogleDriveImage
│   ├── data/
│   │   ├── navigationMap.js          # AABB obstacles, BFS waypoint graph & command parser
│   │   ├── portfolioSections.js      # Verified personal portfolio data & Drive preview helpers
│   │   └── roomConfig.js             # Studio dimensions, desk/chair coordinates & palette
│   ├── three/
│   │   ├── zones/                    # Welcome, Education, Skills, Projects, Achievements & Contact 3D zones
│   │   ├── CameraDirector.jsx        # Entrance, follow, inspect & seated 360° OrbitControls camera
│   │   ├── ComputerSetup.jsx         # Triple curved monitors, PC tower & developer ID card
│   │   ├── DeveloperAvatar.jsx       # Articulated 3D avatar (walk, run, sit/type & book pickup)
│   │   ├── proceduralTextures.js     # High-DPI anti-glare procedural PBR & UI canvas textures
│   │   ├── RoomEnvironment.jsx       # Studio architecture, perimeter LEDs & rugs
│   │   ├── RoomLighting.jsx          # Dynamic LIGHTS ON / OFF PBR lighting rig
│   │   ├── StudioScene.jsx           # Root R3F 3D scene composition
│   │   └── WallDecor.jsx             # 8 clickable 3D certificate glass frames, clock & portrait frame
│   ├── utils/
│   │   └── studioAudio.js            # Built-in Web Audio API coding music synthesizer
│   ├── App.jsx                       # Application state, navigation choreography & keyboard shortcuts
│   └── main.jsx                      # React root entry point
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/Anmolkumar108/interactive-3d-portfolio.git

# 2. Navigate into the folder
cd interactive-3d-portfolio

# 3. Install dependencies
npm install

# 4. Start the local development server
npm run dev

# 5. Build for production
npm run build
```

### Direct Contact Email Setup (Vercel SMTP)
1. Enable **2-Step Verification** in your Google Account and create a 16-character **App Password**.
2. In Vercel **Project Settings → Environment Variables**, add:
   - `GMAIL_USER` = `akanmolbhumihar09@gmail.com`
   - `GMAIL_APP_PASSWORD` = your 16-character App Password
3. Redeploy on Vercel—the Contact form posts to `/api/contact` and delivers emails directly to your Gmail inbox.

---

## Connect With Me

- **Portfolio**: [interactive-3d-portfolio-ten.vercel.app](https://interactive-3d-portfolio-ten.vercel.app/)
- **Email**: [akanmolbhumihar09@gmail.com](mailto:akanmolbhumihar09@gmail.com)
- **GitHub**: [Anmolkumar108](https://github.com/Anmolkumar108)
- **LinkedIn**: [Anmol Kumar](https://www.linkedin.com/in/anmol-kumar-361b90343/)
- **LeetCode**: [anmolsingh001](https://leetcode.com/u/anmolsingh001/)
