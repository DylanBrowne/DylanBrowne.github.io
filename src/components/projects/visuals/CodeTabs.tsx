"use client";

import { useRef, useState } from "react";

/** Condensed from the SpiderThread repository. */
const samples = [
  {
    id: "sockets",
    label: "By hand",
    note: "The first version: open the socket, write the request line by line, read the reply byte by byte.",
    code: `if (portNumber == 443) {
    SSLSocketFactory factory =
        (SSLSocketFactory) SSLSocketFactory.getDefault();
    socket = factory.createSocket(hostName, portNumber);
} else {
    socket = new Socket(hostName, portNumber);
}

out.println("GET " + path + " HTTP/1.1");
out.println("Host: " + hostName);
out.println("Connection: close");
out.println();

while ((character = input.read()) != -1) {
    html.append((char) character);
}`,
  },
  {
    id: "httpclient",
    label: "HttpClient",
    note: "The current version: the library handles connections, TLS and redirects.",
    code: `HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create(theUrl))
    .header("User-Agent", "MyWebCrawler/1.0")
    .header("Accept", "text/html")
    .GET()
    .build();

return CLIENT.send(request,
    HttpResponse.BodyHandlers.ofString());`,
  },
  {
    id: "loop",
    label: "Crawl loop",
    note: "The traversal that sits on top of either one.",
    code: `while (!myUrlQueue.isEmpty()) {
    String currentUrl = myUrlQueue.poll();
    if (!myVisitedUrls.add(currentUrl)) {
        continue;
    }
    // fetch and parse the page, then for each link:
    String next = UrlNormalizer.normalizeUrl(currentUrl, link);
    if (next != null && myDiscoveredUrls.add(next)) {
        myUrlQueue.add(next);
    }
}`,
  },
];

export function CodeTabs() {
  const [active, setActive] = useState(1);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = samples.length - 1;
    const target = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setActive(target);
    tabs.current[target]?.focus();
  };

  return (
    <div className="panel">
      <div role="tablist" aria-label="Code samples" className="flex border-b border-line">
        {samples.map((sample, index) => (
          <button
            key={sample.id}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`tab-${sample.id}`}
            aria-selected={active === index}
            aria-controls={`code-${sample.id}`}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={onKeyDown}
            className="min-h-11 cursor-pointer border-b-2 border-transparent px-4 text-sm text-muted -outline-offset-4 hover:text-paper aria-selected:border-built aria-selected:text-paper"
          >
            {sample.label}
          </button>
        ))}
      </div>
      {samples.map((sample, index) => (
        <div
          key={sample.id}
          role="tabpanel"
          id={`code-${sample.id}`}
          aria-labelledby={`tab-${sample.id}`}
          hidden={active !== index}
        >
          <p className="px-4 pt-3 text-sm text-muted">{sample.note}</p>
          <pre
            tabIndex={0}
            className="overflow-x-auto px-4 py-3 font-mono text-[0.8125rem] leading-relaxed -outline-offset-4"
          >
            <code>{sample.code}</code>
          </pre>
        </div>
      ))}
    </div>
  );
}
