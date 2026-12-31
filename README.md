# Personal exercises for kids

A 12-week home exercise app for kids who do gymnastics. It shows each day's exercises with moving drawings and turns finished sessions into stars.

![The week picker and three exercises with moving drawings](docs/page.png)

## Features

- **12-week plan:** three home sessions a week, about 25 to 40 minutes each, warm-up included
- **Moving drawings:** every exercise is animated and comes with short tips
- **Growing goals:** the numbers go up through the weeks and follow the test results
- **Tests:** weeks 1, 4, 8 and 12 show the progress
- **Stars:** kids tick off their exercises and earn stars when a parent confirms the session
- **Rewards:** parents choose what the stars are worth and mark them as paid
- **Phones and tablets:** several devices show the same stars, and an open page keeps working offline

## Equipment

An exercise mat, a ball, a wall and a timer. Light dumbbells are optional.

## Development

Building needs Node.js 22 or newer. The tests also need Java 25 or newer.

```
npm ci
npm run build
npm test
```
