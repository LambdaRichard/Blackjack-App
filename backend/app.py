from flask import Flask, jsonify, request
from flask_cors import CORS
from blackjack import create_deck, hand_value, is_blackjack

app = Flask(__name__)
# Allow the frontend (opened from a local file) to call this API during development
CORS(app)

STARTING_MONEY = 1000

game = {
    "deck": [],
    "player": [],
    "dealer": [],
    "status": "Click Deal to start",
    "money": STARTING_MONEY,
    "bet": 0,
    "round_active": False
}


def add_money(amount):
    """Add winnings to the bankroll, keeping whole-dollar amounts as integers."""
    total = round(game["money"] + amount, 2)
    game["money"] = int(total) if float(total).is_integer() else total


def end_round(status):
    game["status"] = status
    game["round_active"] = False
    game["bet"] = 0


@app.route("/deal", methods=["POST"])
def deal():
    if game["round_active"]:
        game["status"] = "Finish the current round first."
        return jsonify(get_state(hide_dealer=True))

    data = request.get_json(silent=True) or {}
    try:
        bet = int(data.get("bet", 0))
    except (TypeError, ValueError):
        bet = 0

    if bet <= 0:
        game["status"] = "Enter a bet amount."
        return jsonify(get_state(hide_dealer=True))

    if bet > game["money"]:
        game["status"] = "You cannot bet more than your money."
        return jsonify(get_state(hide_dealer=True))

    game["money"] -= bet
    game["bet"] = bet
    game["deck"] = create_deck()
    game["player"] = [game["deck"].pop(), game["deck"].pop()]
    game["dealer"] = [game["deck"].pop(), game["deck"].pop()]
    game["round_active"] = True

    player_bj = is_blackjack(game["player"])
    dealer_bj = is_blackjack(game["dealer"])

    if player_bj and dealer_bj:
        add_money(bet)
        end_round("Both have Blackjack. Push.")
        return jsonify(get_state(hide_dealer=False))

    if player_bj:
        # Blackjack pays 3:2 -> return the bet plus 1.5x the bet
        add_money(bet + bet * 1.5)
        end_round("Blackjack! You win 3:2.")
        return jsonify(get_state(hide_dealer=False))

    if dealer_bj:
        end_round("Dealer has Blackjack. Dealer wins.")
        return jsonify(get_state(hide_dealer=False))

    game["status"] = "Your turn"
    return jsonify(get_state(hide_dealer=True))


@app.route("/hit", methods=["POST"])
def hit():
    if not game["round_active"]:
        game["status"] = "Click Deal to start a new round."
        return jsonify(get_state(hide_dealer=True))

    game["player"].append(game["deck"].pop())

    if hand_value(game["player"]) > 21:
        end_round("You bust. Dealer wins.")
        return jsonify(get_state(hide_dealer=False))

    return jsonify(get_state(hide_dealer=True))


@app.route("/stand", methods=["POST"])
def stand():
    if not game["round_active"]:
        game["status"] = "Click Deal to start a new round."
        return jsonify(get_state(hide_dealer=False))

    while hand_value(game["dealer"]) < 17:
        game["dealer"].append(game["deck"].pop())

    player_value = hand_value(game["player"])
    dealer_value = hand_value(game["dealer"])
    bet = game["bet"]

    if dealer_value > 21:
        add_money(bet * 2)
        end_round("Dealer busts. You win.")
    elif player_value > dealer_value:
        add_money(bet * 2)
        end_round("You win.")
    elif player_value < dealer_value:
        end_round("Dealer wins.")
    else:
        add_money(bet)
        end_round("Push. Tie game.")

    return jsonify(get_state(hide_dealer=False))


@app.route("/new-game", methods=["POST"])
def new_game():
    game["deck"] = []
    game["player"] = []
    game["dealer"] = []
    game["money"] = STARTING_MONEY
    end_round("New game started. Enter a bet and click Deal.")

    return jsonify(get_state(hide_dealer=False))


def get_state(hide_dealer):
    dealer_cards = game["dealer"]

    # Never send the dealer's hole card to the browser while the round is in play
    if hide_dealer and len(dealer_cards) > 0:
        dealer_cards = [dealer_cards[0], {"rank": "?", "suit": "Hidden"}]

    return {
        "player": game["player"],
        "dealer": dealer_cards,
        "playerValue": hand_value(game["player"]),
        "dealerValue": "?" if hide_dealer else hand_value(game["dealer"]),
        "status": game["status"],
        "money": game["money"],
        "bet": game["bet"]
    }


if __name__ == "__main__":
    app.run(port=5000, debug=True)
