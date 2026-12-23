---
title: Tetris
summary: A team version of Tetris with a Panic mode that warns you when your stack gets too high.
order: 5
status: Complete
period: February to March 2026
team: Four-person course project
role: I built the Panic mode warnings, the next-piece panel and most of the info panel.
tech: [Java, Swing]
picture: blocks
layers:
  - title: The stack climbs
    text: In Panic mode, the game checks how high the blocks reach every time a piece lands.
  - title: The game speaks up
    text: Just past halfway up the board it announces “worry”. Just past three quarters, it announces “panic”.
  - title: The border reacts
    text: The border flashes yellow, then red and faster. The game doesn’t need to know the border exists.
highlights:
  - The course gave us the basic game rules. We built the window, the panels, the scoring and the warnings around them.
---

## My part

I built the panel that shows the next piece, most of the panel with the score and controls, and the warnings in Panic mode. The warnings meant adding two new states to the game itself, then making the border respond to them. A teammate wrote the scoring.

## Decisions

### Announcing changes instead of calling panels

The game announces that something changed, and each panel decides what to do about it. The flashing border only had to listen for the two new states.

### One timer for both warnings

Yellow and red use the same timer at different speeds, so the two warnings can never flash at the same time.

## The code

It’s in a private class repository, so I can’t link to it here.
