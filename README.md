# Personal exercises for kids

A home exercise app for kids who do gymnastics. Parents make the plans, and the app shows each day's exercises with moving drawings and turns finished exercises into stars.

![The week picker and three exercises with moving drawings](docs/page.png)

## Features

- **52 exercises:** core, strength, balance, flexibility, posture, turns, jumps, coordination, endurance, ball, rope and hoop
- **Plans of your own:** choose the days, exercises, rounds, goals, test weeks and number of weeks
- **Ready 12-week plan:** three home sessions a week, about 25 to 40 minutes each, warm-up included
- **Users:** every child has their own plans and stars
- **Moving drawings:** every exercise in the collection is animated and comes with short tips
- **Your own exercises:** add one with a few words and a link to a video
- **Growing goals:** the numbers go up through the weeks and follow the test results
- **Tests:** test weeks show the progress
- **Stars:** kids tick off their exercises and earn stars when a parent confirms the session, with bonuses for full days and weeks
- **Rewards:** parents choose what the stars are worth and mark them as paid
- **Phones and tablets:** several devices show the same stars, and an open page keeps working offline

## Equipment

The ready plan needs an exercise mat, a ball, a wall and a timer. Other exercises use a gym mat, a rope, a hoop or an exercise bike. Light dumbbells are optional.

## Development

Building needs Node.js 22 or newer. The tests also need Java 25 or newer.

```
npm ci
npm run build
npm test
```
