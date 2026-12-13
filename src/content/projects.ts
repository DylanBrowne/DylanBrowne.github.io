/**
 * Project copy. Every claim here should be traceable to a repository or to the owner.
 * Anything not yet working belongs in `spiderThread.inProgress` or `.planned`, never in `highlights`.
 */
import type { Note, OtherRepoId, Project, ProjectId } from "./types";

export const projects: Record<ProjectId, Project> = {
  spiderthread: {
    id: "spiderthread",
    name: "SpiderThread",
    shortName: "SpiderThread",
    summary:
      "A web crawler in Java that I’m building on my own. Give it a URL and it fetches the page, pulls out the links and works through them breadth-first. A JavaFX dashboard shows what’s done and what’s still queued.",
    team: "Solo project",
    solo: true,
    period: "September 2026 to now",
    repo: "https://github.com/DylanBrowne/SpiderThread",
    technologies: ["Java", "Maven", "JavaFX", "HttpClient", "Sockets"],
    highlights: [
      "Fetches pages with Java’s HttpClient and follows redirects",
      "An HTML parser I wrote by hand that pulls quoted href values out of anchor tags",
      "Breadth-first crawl with a queue, a set of discovered URLs and a set of visited ones",
      "A JavaFX dashboard that shows processed and queued URLs while the crawl runs",
      "A first version of background crawling, so the window doesn’t freeze",
      "A first version of URL cleanup: relative links resolved, only HTTP and HTTPS kept, fragments dropped. ChatGPT drafted this class and I reviewed it",
    ],
    decisions: [
      {
        title: "Read bytes, not lines",
        body: "In the socket version I switched from BufferedReader to InputStream, because reading by line changed the response before I could parse it.",
      },
      {
        title: "Setting aside code that worked",
        body: "HttpClient already did what my response parser did, so I moved the parser into an archive package and marked it deprecated. The hand-written socket code is still in PageFetcher, unused.",
      },
      {
        title: "Discovered isn’t the same as visited",
        body: "A URL goes into the discovered set the moment it’s queued, so a link that shows up on many pages only gets queued once.",
      },
      {
        title: "Keep the window responsive",
        body: "The crawl runs as a JavaFX Task on its own thread and sends read-only snapshots back to the window.",
      },
    ],
    myPart: null,
    learned: [
      "What HTTP looks like on the wire: the request line, headers, status codes and chunked bodies",
      "Parsing by walking a string one character at a time",
      "How a queue and two sets turn a pile of links into an orderly crawl",
    ],
  },

  "transcript-summarizer": {
    id: "transcript-summarizer",
    name: "Transcript Summarizer",
    shortName: "Summarizer",
    summary:
      "A Spring Boot REST API that summarizes pasted text or a public web page. The summary comes from Llama 3.1 running on the same machine through Ollama.",
    team: "Solo project",
    solo: true,
    period: "Started February 2026",
    repo: "https://github.com/DylanBrowne/transcript-summarizer",
    technologies: ["Java", "Spring Boot", "Maven", "Ollama", "Llama 3.1", "JSoup"],
    highlights: [
      "POST /api/summarize takes text, a url and an optional maxWords limit",
      "JSoup downloads a page and keeps its readable text",
      "RestTemplate calls Ollama on localhost with streaming off, so the reply arrives as one JSON object",
      "GET /api/health confirms the server is running",
    ],
    decisions: [
      {
        title: "One job per layer",
        body: "Controllers handle HTTP, a service does the summarizing, and small data objects carry what passes between them.",
      },
      {
        title: "A prompt is a request, not a guarantee",
        body: "The prompt asks the model to stay under the word limit. If it doesn’t, the controller trims the reply anyway.",
      },
      {
        title: "Fail with a specific reason",
        body: "No text or URL, a page that can’t be reached and an Ollama that isn’t running each throw an exception with its own message. The API doesn’t turn those into custom HTTP errors yet.",
      },
    ],
    myPart: null,
    learned: [
      "Writing a Spring Boot controller and the data objects behind it",
      "Calling one HTTP service from another and handling it being down",
    ],
  },

  "drone-monitor": {
    id: "drone-monitor",
    name: "Autonomous Drone Security Monitor",
    shortName: "Drones",
    summary:
      "A class team project. It takes simulated telemetry from several drones, flags readings that look unsafe, shows them on a dashboard and saves each anomaly in SQLite.",
    team: "Class team project",
    solo: false,
    period: null,
    repo: null,
    technologies: ["Java", "SQLite", "MVC", "Strategy pattern", "UML"],
    highlights: [
      "Simulates telemetry for multiple drones: GPS position, altitude, battery, orientation and velocity",
      "Detects unsafe battery levels, sharp turns and GPS jumps",
      "Shows telemetry on a dashboard",
      "Saves anomalies in SQLite",
    ],
    decisions: [
      {
        title: "How it’s designed",
        body: "The code follows the MVC pattern and uses the Strategy pattern, and we modeled the system in UML.",
      },
    ],
    myPart: null,
    learned: [],
  },

  "pothole-detection": {
    id: "pothole-detection",
    name: "Pothole Detection App",
    shortName: "Potholes",
    summary:
      "An app from UHackathon 2026. It listens for hard jolts while your phone is moving, notes where they happened and sends them to our team’s server.",
    team: "Team of three, Here for Free Food (HF³)",
    solo: false,
    period: "May 2026",
    repo: "https://github.com/DylanBrowne/pothole_detection_app",
    devpost: "https://devpost.com/software/pothole-detector",
    technologies: ["React Native", "Expo", "TypeScript", "SQLite"],
    highlights: [
      "It only reads the accelerometer while GPS says the phone is moving",
      "A reading over 2.5 g starts a half-second burst of motion data",
      "Events are saved to SQLite first and uploaded every 30 seconds",
      "A map shows nearby reported potholes, colored by severity",
      "Runs on a phone through Expo Go",
      "My teammates built the backend (FastAPI, in Docker) and a web dashboard, each in its own repository",
      "The team used Claude and ChatGPT to build quickly, as the Devpost page says",
    ],
    decisions: [
      {
        title: "A phone can sit at any angle",
        body: "The gyroscope tracks rotation during each burst, so the app can tell which way is up however the phone is mounted.",
      },
      {
        title: "Listening costs battery",
        body: "A 50 Hz trigger watches for spikes, and faster sampling only happens during a burst.",
      },
      {
        title: "One bump should count once",
        body: "After a detection, the app waits five seconds before it can fire again.",
      },
      {
        title: "Roads have dead zones",
        body: "Events that fail to upload stay marked as unsent and get retried on the next cycle.",
      },
    ],
    myPart: [
      "The mobile app, in this repository",
      "Driving detection from GPS speed, the SQLite event store and the upload loop",
      "The first version of the gyroscope reorientation module",
    ],
    learned: [
      "Working with noisy sensor data",
      "Designing for a connection that comes and goes",
      "A hackathon suits a smaller core app with less backend work. We took on a lot",
    ],
  },

  tetris: {
    id: "tetris",
    name: "Tetris",
    shortName: "Tetris",
    summary:
      "A Tetris game in Java Swing from a team of five. The game announces changes and the panels react to them, instead of reaching into the game.",
    team: "Team of five",
    solo: false,
    period: "February to March 2026",
    repo: null,
    technologies: ["Java", "Swing", "Observer pattern"],
    highlights: ["Game logic, collision detection and state, behind a Swing interface"],
    decisions: [
      {
        title: "Events instead of direct calls",
        body: "The game announces changes and the panels subscribe, so adding a new reaction doesn’t mean rewiring the others.",
      },
    ],
    myPart: [
      "Four or more PropertyChangeListener classes for the Observer pattern",
      "Two threshold detectors that trigger interface changes, including a flashing border driven by a reusable Timer",
      "Extensions to the GameState enum",
      "A game mode dialog",
      "Javadoc for more than 15 classes and methods",
    ],
    learned: [],
  },
};

export const projectOrder: ProjectId[] = [
  "spiderthread",
  "transcript-summarizer",
  "drone-monitor",
  "pothole-detection",
  "tetris",
];

/**
 * SpiderThread's roadmap, matching the status section of its README (December 2026).
 * Nothing under `inProgress` or `planned` is presented as finished.
 */
export const spiderThread = {
  inProgress: [
    "Stopping a crawl partway through",
    "Better error handling and HTTP response processing",
    "Refining background crawling and URL validation",
  ],
  planned: [
    "Multithreaded crawling",
    "Domain restrictions and crawl limits",
    "PostgreSQL storage",
    "Search and indexing",
    "Spring Boot API",
    "Docker support",
  ],
  archived: [
    "HTTP and HTTPS GET requests written by hand over Socket and SSLSocket (still in PageFetcher, now unused)",
    "A response parser for status codes, headers, Content-Length and chunked bodies (in the archive package, marked deprecated)",
  ],
  nextChallenge:
    "Going concurrent means the queue and both sets have to be safe to share between threads.",
  timeline: [
    { when: "September 2026", what: "Opened sockets, sent GET requests by hand and printed the raw replies." },
    { when: "September 2026", what: "Wrote an HTML parser that separates tags from text, then a parser for HTTP responses." },
    { when: "November 2026", what: "Split the code into MVC packages and moved fetching to HttpClient." },
    { when: "November 2026", what: "Converted to Maven and added the first JavaFX window." },
    { when: "December 2026", what: "Added link extraction, the crawl queue, URL normalization and live progress." },
  ] satisfies { when: string; what: string }[],
};

export const otherRepos: Record<OtherRepoId, Note & { href: string }> = {
  "leetcode-tracker": {
    title: "LeetCode tracker",
    body: "A small Python script that logs practice problems, the pattern each one uses and how confident I am, in SQLite.",
    href: "https://github.com/DylanBrowne/leetcode-tracker",
  },
  "neetcode-submissions": {
    title: "NeetCode submissions",
    body: "My NeetCode.io problem solutions in Java.",
    href: "https://github.com/DylanBrowne/neetcode-submissions",
  },
};
