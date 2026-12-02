# Blackjack Web App

A full-stack Blackjack game with a Python **Flask** REST API backend and a **JavaScript / HTML / CSS** frontend.

<!-- Add a screenshot of the game here, e.g.: ![Blackjack screenshot](screenshot.png) -->

## Features

- Deal, Hit, Stand, and New Game actions backed by a Flask REST API
- Server-side game logic: deck shuffling, soft/hard ace scoring, dealer stands on 17
- Natural Blackjack detection with a 3:2 payout (and push when both have Blackjack)
- Betting with a running bankroll and bet validation
- The dealer's hole card is never sent to the browser until the round ends
- Animated card dealing with custom face-card art for every suit

## How to Run

**Requirements:** Python 3.10+ and a modern browser (Chrome or Edge).

1. Install the dependencies:
   ```
   pip install -r requirements.txt
   ```
2. Start the backend server from the project folder:
   ```
   python backend/app.py
   ```
   The API runs at `http://127.0.0.1:5000`.
3. Open `frontend/index.html` in your browser and play.

## Project Structure

```
backend/
  app.py          Flask routes: /deal, /hit, /stand, /new-game
  blackjack.py    Deck creation, hand scoring, Blackjack detection
frontend/
  index.html      Game table layout
  app.js          API calls and card rendering
  style.css       Table, card, and animation styles
static/           Face-card images (co = hearts, ro = diamonds, bich = spades, chuong = clubs)
```

## API

| Endpoint    | Method | Body           | Description                          |
|-------------|--------|----------------|--------------------------------------|
| `/deal`     | POST   | `{"bet": 50}`  | Place a bet and deal a new hand      |
| `/hit`      | POST   |                | Draw a card for the player           |
| `/stand`    | POST   |                | Dealer plays out and the round ends  |
| `/new-game` | POST   |                | Reset the bankroll to $1000          |
