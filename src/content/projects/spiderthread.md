---
title: SpiderThread
summary: A web crawler I’m building to learn how crawling really works. Give it one page and it follows the links from there.
order: 3
status: In development
period: Started September 2026
team: Solo project
role: I design and build it. ChatGPT drafted one class, which cleans up web addresses, and I reviewed it.
tech: [Java, JavaFX, Maven]
repo: https://github.com/DylanBrowne/SpiderThread
picture: crawl
layers:
  - title: Start with one page
    text: You type in a web address, and SpiderThread downloads that page’s HTML.
  - title: Read it for links
    text: A parser I wrote by hand walks through the HTML one character at a time and picks out the links.
  - title: Visit each page once
    text: New links wait in line, and every address is remembered. A page linked from ten places still gets one visit.
highlights:
  - While it crawls, a dashboard shows which pages are done and which are still waiting.
---

## Why I’m building it

I wanted to understand the ideas underneath a web crawler, so I’m building one from the ground up. It has to ask for a page, read the reply, find the links and decide where to go next.

## Decisions

### Doing it the hard way first

My first version opened a network connection and wrote the request by hand, then read the raw reply. Later I moved to Java’s built-in HTTP client, which does that job better. The hand-written code is still in the project, but the crawler no longer uses it. It taught me what the library is doing for me.

### Found isn’t the same as visited

A page is remembered the moment its link is found, not when it’s visited. Otherwise a page linked from ten places would get in line ten times.

### Keeping the window responsive

The crawl runs in the background and sends the dashboard a snapshot after each page, so the window doesn’t freeze while pages download.

## What’s next

Stopping a crawl partway through, then crawling several pages at once. That second one is the interesting part, because the line of waiting pages has to be safe to share.
