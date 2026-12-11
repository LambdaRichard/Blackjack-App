const API_URL = "http://127.0.0.1:5000";

async function callApi(path, payload) {
  const options = { method: "POST" };
  if (payload) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(payload);
  }

  try {
    const response = await fetch(API_URL + path, options);
    const data = await response.json();
    updateGame(data);
  } catch (err) {
    document.getElementById("status").textContent =
      "Can't reach the server. Start it with: python backend/app.py";
  }
}

function deal() {
  const bet = document.getElementById("betAmount").value;
  return callApi("/deal", { bet: bet });
}

function hit() {
  return callApi("/hit");
}

function stand() {
  return callApi("/stand");
}

function updateGame(data) {
  document.getElementById("money").textContent = data.money;
  document.getElementById("currentBet").textContent = data.bet;
  document.getElementById("playerValue").textContent = data.playerValue;
  document.getElementById("dealerValue").textContent = data.dealerValue;
  document.getElementById("status").textContent = data.status;

  renderCards("playerCards", data.player);
  renderCards("dealerCards", data.dealer);
}

function renderCards(elementId, cards) {
  const container = document.getElementById(elementId);
  container.innerHTML = "";

  cards.forEach(function (card, index) {
    const cardElement = document.createElement("div");
    cardElement.className = "card";
    if (elementId === "dealerCards") {
      cardElement.classList.add("dealer-card");
    } else {
      cardElement.classList.add("player-card");
    }
    cardElement.style.animationDelay = index * 120 + "ms";
    if (card.rank === "?") {
      cardElement.classList.add("hidden");
      cardElement.innerHTML = '<div class="card-back">BLACKJACK</div>';
    } else {
      const suitSymbol = getSuitSymbol(card.suit);
      const colorClass = getSuitColor(card.suit);

      cardElement.classList.add(colorClass);

      cardElement.innerHTML =
        '<div class="card-corner top">' +
          '<span>' + card.rank + '</span>' +
          '<span>' + suitSymbol + '</span>' +
        '</div>' +
        getFaceCardArt(card.rank, suitSymbol, card.suit) +
        '<div class="card-corner bottom">' +
          '<span>' + card.rank + '</span>' +
          '<span>' + suitSymbol + '</span>' +
        '</div>';
    }

    container.appendChild(cardElement);
  });
}

function getSuitSymbol(suit) {
  if (suit === "Hearts") return "&hearts;";
  if (suit === "Diamonds") return "&diams;";
  if (suit === "Clubs") return "&clubs;";
  if (suit === "Spades") return "&spades;";

  return "?";
}

function getSuitColor(suit) {
  if (suit === "Hearts" || suit === "Diamonds") {
    return "red-card";
  }

  return "black-card";
}

// Image files use Vietnamese suit names: co = hearts, ro = diamonds, bich = spades, chuong = clubs
const SUIT_FILE_NAMES = {
  Hearts: "co",
  Diamonds: "ro",
  Spades: "bich",
  Clubs: "chuong"
};

const FACE_CARD_NAMES = {
  J: "jack",
  Q: "queen",
  K: "king"
};

function getFaceCardArt(rank, suitSymbol, suit) {
  const faceName = FACE_CARD_NAMES[rank];
  const suitName = SUIT_FILE_NAMES[suit];

  if (!faceName || !suitName) {
    return '<div class="card-suit">' + suitSymbol + '</div>';
  }

  const imagePath = "../static/" + faceName + "-card-" + suitName + ".png";
  const altText = faceName.charAt(0).toUpperCase() + faceName.slice(1) + " of " + suit;

  return (
    '<div class="' + faceName + '-image-wrap">' +
      '<img class="' + faceName + '-image" src="' + imagePath + '" alt="' + altText + '">' +
    '</div>'
  );
}

function newGame() {
  return callApi("/new-game");
}
