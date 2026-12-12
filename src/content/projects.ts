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
      "A Java web crawler I’m building on my own to understand each step of crawling. Give it a URL and it fetches the page, pulls out the links and works through them breadth-first while a JavaFX dashboard shows what is processed and what is still queued.",
    team: "Solo project",
    solo: true,
    period: "September 2026 to now",
    repo: "https://github.com/DylanBrowne/SpiderThread",
    technologies: ["Java", "Maven", "JavaFX", "HttpClient", "Sockets"],
    highlights: [
      "Fetches pages with Java’s HttpClient and follows redirects",
      "Hand-written HTML parser that pulls quoted href values out of anchor tags",
      "Breadth-first crawl using a FIFO queue, a discovered set and a visited set",
      "JavaFX dashboard showing processed and queued URLs as the crawl runs",
      "First version of background crawling, so the window stays responsive",
      "First version of URL normalization: relative links resolved, HTTP and HTTPS only, fragments dropped (I had ChatGPT draft this class, then reviewed it)",
    ],
    decisions: [
      {
        title: "Read bytes, not lines",
        body: "In the socket version, switching from BufferedReader to InputStream stopped line handling from altering the response before I could parse it.",
      },
      {
        title: "Retire code that worked",
        body: "HttpClient already did what my response parser did, so I moved the parser into an archive package and marked it deprecated. The hand-written socket code is still in PageFetcher as an unused method.",
      },
      {
        title: "Discovered is not the same as visited",
        body: "A URL joins the discovered set as soon as it is queued, so a link repeated across many pages is only queued once.",
      },
      {
        title: "Keep the window responsive",
        body: "The crawl runs as a JavaFX Task on its own thread and sends read-only snapshots back to the interface.",
      },
    ],
    myPart: null,
    learned: [
      "HTTP as text on the wire: request line, headers, status codes, chunked bodies",
      "Parsing by walking a string one character at a time",
      "How a queue and two hash sets turn a pile of links into an orderly traversal",
    ],
  },

  "transcript-summarizer": {
    id: "transcript-summarizer",
    name: "Transcript Summarizer",
    shortName: "Summarizer",
    summary:
      "A Spring Boot REST API that turns pasted text, or a public web page, into a short summary using Llama 3.1 running on the same machine through Ollama.",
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
        body: "Controllers deal with HTTP, a service does the summarizing, and small data objects describe what crosses each boundary.",
      },
      {
        title: "A prompt is a request, not a guarantee",
        body: "The prompt asks the model to respect the word limit, and the controller trims the reply anyway if it doesn’t.",
      },
      {
        title: "Fail with a specific reason",
        body: "A request with neither text nor URL, an unreachable page and an unavailable Ollama each throw an exception with its own message. The API does not yet turn those into custom HTTP error responses.",
      },
    ],
    myPart: null,
    learned: [
      "Writing a Spring Boot controller and the data transfer objects behind it",
      "Calling one HTTP service from inside another and handling it being away",
    ],
  },

  "drone-monitor": {
    id: "drone-monitor",
    name: "Autonomous Drone Security Monitor",
    shortName: "Drones",
    summary:
      "A class team project that processes simulated telemetry from several drones, flags readings that look unsafe, shows them on a dashboard and records each anomaly in SQLite.",
    team: "Class team project",
    solo: false,
    period: null,
    repo: null,
    technologies: ["Java", "SQLite", "MVC", "Strategy pattern", "UML"],
    highlights: [
      "Simulates telemetry for multiple drones: GPS position, altitude, battery, orientation and velocity",
      "Detects unsafe battery levels, sharp turns and GPS jumps",
      "Shows telemetry on a dashboard",
      "Records anomalies persistently in SQLite",
    ],
    decisions: [
      {
        title: "Model-View-Controller",
        body: "The code is organized with the MVC pattern.",
      },
      {
        title: "Strategy pattern",
        body: "The design uses the Strategy pattern.",
      },
      {
        title: "UML",
        body: "The system was designed in UML.",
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
      "A hackathon app that listens for hard jolts while your phone is moving, records where they happened and uploads them to our team’s server.",
    team: "Team of three, Here for Free Food (HF³)",
    solo: false,
    period: "May 2026",
    repo: "https://github.com/DylanBrowne/pothole_detection_app",
    technologies: ["React Native", "Expo", "TypeScript", "SQLite", "Python", "FastAPI"],
    highlights: [
      "The accelerometer is only read while GPS shows the phone moving",
      "A reading over 2.5 g triggers a half-second burst of motion data",
      "Events are written to SQLite first and uploaded every 30 seconds",
      "A map shows nearby reported potholes, colored by severity",
      "The FastAPI backend lives in a separate repository",
    ],
    decisions: [
      {
        title: "A phone can sit at any angle",
        body: "The gyroscope tracks rotation during each burst so the app can still tell which way is up, however the phone is mounted.",
      },
      {
        title: "Listening costs battery",
        body: "A 50 Hz trigger watches for spikes, and faster sampling is only requested during a burst.",
      },
      {
        title: "One bump should count once",
        body: "After a detection the app waits five seconds before it can fire again.",
      },
      {
        title: "Roads have dead zones",
        body: "Events that fail to upload stay marked as unsent and are retried on the next cycle.",
      },
    ],
    myPart: [
      "Detecting when the phone is driving from GPS speed",
      "The SQLite event store and the periodic upload to the backend",
      "The first version of the gyroscope reorientation module",
    ],
    learned: ["Working with noisy sensor data", "Designing for a connection that comes and goes"],
  },

  tetris: {
    id: "tetris",
    name: "Tetris",
    shortName: "Tetris",
    summary:
      "A Java Swing Tetris built by a team of five, where the interface panels react to events from the game instead of reaching into it.",
    team: "Team of five",
    solo: false,
    period: "February to March 2026",
    repo: null,
    technologies: ["Java", "Swing", "Observer pattern"],
    highlights: ["Game logic, collision detection and state management behind a Swing interface"],
    decisions: [
      {
        title: "Events instead of direct calls",
        body: "The game announces changes and panels subscribe, so a new reaction can be added without rewiring the others.",
      },
    ],
    myPart: [
      "Observer pattern with PropertyChangeListener across four or more listener classes",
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
    "Making the crawl concurrent means the queue and both sets have to be safe to share between threads.",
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
    body: "A small Python script that logs practice problems, their patterns and my confidence in SQLite.",
    href: "https://github.com/DylanBrowne/leetcode-tracker",
  },
  "neetcode-submissions": {
    title: "NeetCode submissions",
    body: "My NeetCode.io problem solutions in Java.",
    href: "https://github.com/DylanBrowne/neetcode-submissions",
  },
};
