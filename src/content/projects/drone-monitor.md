---
title: Drone Monitor
summary: A dashboard that watches simulated drones and flags readings that look unsafe.
order: 2
status: Complete
period: October to December 2026
team: Four-person course project
role: I built the detection system and the storage behind it.
tech: [Java, Swing, SQLite, JUnit]
repo: https://github.com/connereliuk-arch/tcss360_project_drone
picture: flight
layers:
  - title: Readings come in
    text: About once a second, each simulated drone reports its position, altitude, speed, heading and battery.
  - title: Seven checks look for trouble
    text: Each one answers a single question, such as whether a drone just jumped too far or turned too sharply.
  - title: Anything unsafe is kept
    text: Flagged readings are saved to a database, where they can be looked up by drone, type or date.
highlights:
  - I built the detection system and the storage behind it. Three teammates built the dashboard, the simulator and the loop that runs it all.
---

## The problem

A drone can fail in several ways at once. The battery drains, the position jumps, or it climbs higher than it should. Our team built a monitor that watches a few simulated drones and points out the moment something looks wrong.

## My part

I wrote the seven checks, the database code that saves what they find, and the tests for the original detector and the database.

## Decisions

### Seven small checks instead of one big class

My first version kept every rule in a single class, and it grew with each new rule. I replaced it with one small class per rule, all sharing the same interface. Adding a check now means writing one class and adding it to a list.

### Limits are passed in

Each check is given its limit when it’s created, so the same code works for a cautious setup or a relaxed one.

### Measuring distance on a globe

To spot a position that jumped too far, I calculate the real distance between two coordinates on the Earth’s surface. Tiny rounding errors could push that math out of range, so I added a guard for it.
