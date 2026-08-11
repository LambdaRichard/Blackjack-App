#from flask import Flask, request, jsonify
from flask_cors import CORS
from flask import Flask, jsonify, render_template, request
from blackjack import create_deck, hand_value

app = Flask(__name__)
# This enables CORS for ALL routes from ALL origins (good for development)
CORS(app)

game = {
    "deck": [],
    "player": [],
    "dealer": [],
    "status": "Click Deal to start",
    "money": 1000,
    "bet": 0,
    "round_active": False
}

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/deal", methods=["POST"])
def deal():
    data = request.json
    bet = int(data.get("bet", 0))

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
    game["status"] = "Your turn"
    game["round_active"] = True

    return jsonify(get_state(hide_dealer=True))

@app.route("/hit", methods=["POST"])
def hit():
    if not game["round_active"]:
        game["status"] = "Click Deal to start a new round."
        return jsonify(get_state(hide_dealer=True))

    game["player"].append(game["deck"].pop())

    if hand_value(game["player"]) > 21:
        game["status"] = "You bust. Dealer wins."
        game["round_active"] = False
        game["bet"] = 0

    return jsonify(get_state(hide_dealer=True))

@app.route("/stand", methods=["POST"])
def stand():
    while hand_value(game["dealer"]) < 17:
        game["dealer"].append(game["deck"].pop())

    player_value = hand_value(game["player"])
    dealer_value = hand_value(game["dealer"])

    if dealer_value > 21:
        game["status"] = "Dealer busts. You win."
        game["money"] += game["bet"] * 2
    elif player_value > dealer_value:
        game["status"] = "You win."
        game["money"] += game["bet"] * 2
    elif player_value < dealer_value:
        game["status"] = "Dealer wins."
    else:
        game["status"] = "Push. Tie game."
        game["money"] += game["bet"]

    game["round_active"] = False
    game["bet"] = 0

    return jsonify(get_state(hide_dealer=False))

def get_state(hide_dealer):
    dealer_cards = game["dealer"]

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
@app.route("/new-game", methods=["POST"])
def new_game():
    game["deck"] = []
    game["player"] = []
    game["dealer"] = []
    game["status"] = "New game started. Enter a bet and click Deal."
    game["money"] = 1000
    game["bet"] = 0
    game["round_active"] = False

    return jsonify(get_state(hide_dealer=False))

if __name__ == "__main__":
    app.run(port=5000, debug=True)
