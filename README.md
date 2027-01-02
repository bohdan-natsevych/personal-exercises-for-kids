# Personal exercises for kids

A home exercise app for kids who do gymnastics. A trainer makes the plans, and the app shows the athlete each day's exercises with moving drawings and turns finished exercises into stars.

![The week picker and three exercises with moving drawings](docs/page.png)

## Features

- **91 exercises:** core, strength, balance, flexibility, posture, turns, jumps, coordination, endurance, ball, rope, hoop, blocks and dumbbells
- **23 warm-ups:** a collection of their own, for every training day
- **Plans of your own:** choose the number of weeks, the training days, the warm-up, the exercises, the numbers, rounds and test weeks
- **One week or all weeks:** a change counts for the weeks that are ticked, or for every week
- **Several athletes:** everyone has their own plans and stars
- **Moving drawings:** every exercise in the collection is animated and comes with short tips
- **Your own exercises:** add one with a few words and a link to a video
- **Growing goals:** the numbers go up through the weeks and follow the test results
- **Tests:** test weeks show the progress
- **Stars and rewards:** athletes earn stars for finished exercises, with bonuses for full days and weeks, and the trainer chooses the reward. Stars only, or no stars at all, work too
- **Approval:** the trainer approves every finished day, or days count by themselves
- **Phones and tablets:** several devices show the same plan and stars, and an open page keeps working offline

## Equipment

Many exercises need only an exercise mat and a wall. Others use a gym mat, a ball, a rope, a hoop, yoga blocks, light dumbbells or an exercise bike. Every exercise says what it needs.

## Development

Building needs Node.js 22 or newer. The tests also need Java 25 or newer.

```
npm ci
npm run build
npm test
```
