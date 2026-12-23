---
title: Pothole Detector
summary: A phone app that feels when you drive over a pothole and saves where it happened.
order: 4
status: Prototype
period: May 2026
team: Three people at UHackathon 2026
role: I started the mobile app, including driving detection, correcting for the phone’s angle, and the first version of saving and sending events.
tech: [TypeScript, React Native, Expo, SQLite]
repo: https://github.com/DylanBrowne/pothole_detection_app
picture: road
layers:
  - title: It waits until you’re moving
    text: The app only listens to the motion sensor while GPS says the phone is moving.
  - title: It feels a jolt
    text: Anything over 2.5 g starts a half-second recording, corrected for the angle the phone is sitting at.
  - title: It saves first, then sends
    text: Each event is stored on the phone and uploaded every 30 seconds. If there’s no signal, it tries again later.
highlights:
  - Three of us made it for UHackathon 2026. I started the mobile app, and my teammates built the server and the web dashboard.
---

## The problem

Cities often learn about potholes when someone takes the time to report one. Phones already ride along in most cars and can feel every bump, so our team tried letting them do the reporting.

## My part

I set up the mobile app and wrote its first version: noticing when you’re driving, recording the jolt, storing it and sending it. I also added the correction for the phone’s angle, described below. My teammates built the server and the dashboard, and did much of the later work on the app.

We used Claude and ChatGPT to move quickly, as our [Devpost page](https://devpost.com/software/pothole-detector) says.

## Decisions

### A phone can sit at any angle

A phone in a cup holder feels a bump differently from one on the dashboard. The app uses gravity to work out which way is up, then follows the phone’s rotation during the recording, so it always measures up and down.

### One bump counts once

After a detection, the app waits five seconds before it can record another.

### Roads have dead zones

Each event waits on the phone until the server accepts it. If an upload fails, the app tries again 30 seconds later. Recordings too short to be useful are skipped.

## What I learned

Sensor data is noisy, and a connection can’t be counted on. I also learned that a hackathon suits a smaller idea. We took on a lot.

We never measured how accurate the detection is, so I’d call this a prototype.
