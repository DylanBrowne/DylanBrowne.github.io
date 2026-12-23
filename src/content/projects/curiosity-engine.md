---
title: Curiosity Engine
summary: An app I’m building to help people find places they didn’t know to look for.
order: 1
status: In development
period: Started December 2026
team: Solo project
role: I make the design and engineering decisions, using Claude Code as an AI development collaborator.
tech: [Java, Spring Boot, PostgreSQL, PostGIS, Docker]
repo: https://github.com/DylanBrowne/Curiosity-Engine
near: Puget Sound
story: map
layers:
  - title: It starts as a mess
    text: Thousands of records arrive from Wikidata. I keep each one exactly as it came, so I can always go back to the original.
  - title: Then it gets sorted out
    text: Every record is checked and put into the same shape. Bad ones are set aside with a reason, and the rest carry on.
  - title: Then it connects
    text: Places link to what’s nearby, and to the people and styles behind them. A new version replaces the old one only if it passes its checks.
highlights:
  - The latest build holds 8,253 places around Puget Sound and more than 46,000 links between places and topics.
  - The data side works today. The app people will use comes next.
---

## The problem

Search is good at finding what you already know to ask for. It’s much worse at showing you something you’d love but have never heard of. Curiosity Engine starts from one place and leads to others through what they share: the same architect, the same style, or a short walk between them.

## What I’ve built so far

Three jobs run one after another. The first collects places from Wikidata, the second adds a short description and a photo where the license allows it, and the third turns everything into a connected map.

Running them again is cheap, because places that haven’t changed since the last run aren’t downloaded again.

## Decisions

### One database instead of four systems

I compared this with a setup that used a separate graph database, a scheduler and file storage. For thousands of places, PostgreSQL does the whole job, and it’s one thing to run, pay for and understand.

### All or nothing

Each new map is built and checked inside a single transaction. If a check fails, nothing changes, so a bad build never replaces a good one.

### Leaving out the obvious links

Almost every place around here is “in” Seattle, Tacoma or a county. Following links like that makes every path look the same, so I left them out and kept the ones that lead somewhere interesting.

## What’s next

Outlines and visitor details from OpenStreetMap, then the app itself.
