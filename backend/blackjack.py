import random

SUITS = ["Hearts", "Diamonds", "Clubs", "Spades"]
RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]

def create_deck():
    deck = []
    for suit in SUITS:
        for rank in RANKS:
            deck.append({"rank": rank, "suit": suit})
    random.shuffle(deck)
    return deck

def hand_value(hand):
    value = 0
    aces = 0

    for card in hand:
        rank = card["rank"]

        if rank in ["J", "Q", "K"]:
            value += 10
        elif rank == "A":
            value += 11
            aces += 1
        else:
            value += int(rank)

    while value > 21 and aces > 0:
        value -= 10
        aces -= 1

    return value


def is_blackjack(hand):
    """A natural Blackjack is exactly two cards totaling 21."""
    return len(hand) == 2 and hand_value(hand) == 21
