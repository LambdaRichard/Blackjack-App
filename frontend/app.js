async function deal() {
  const bet = document.getElementById("betAmount").value;
  const response = await fetch("http://127.0.0.1:5000/deal", {
     method: "POST",
     headers: {
       "Content-Type": "application/json"
     },

     body: JSON.stringify({ bet: bet 
     })
   });

  const data = await response.json();
  updateGame(data);
}

async function hit() {
  const response = await fetch("http://127.0.0.1:5000/hit", { method: "POST" });
  const data = await response.json();
  updateGame(data);
}

async function stand() {
  const response = await fetch("http://127.0.0.1:5000/stand", { method: "POST" });
  const data = await response.json();
  updateGame(data);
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

  if (suit === "Heart") return "&hearts;";
  if (suit === "Diamond") return "&diams;";
  if (suit === "Club") return "&clubs;";
  if (suit === "Spade") return "&spades;";

  return "?";
}

function getSuitColor(suit) {
  if (
    suit === "Hearts" ||
    suit === "Diamonds" ||
    suit === "Heart" ||
    suit === "Diamond"
  ) {
    return "red-card";
  }

  return "black-card";
}

function getFaceCardArt(rank, suitSymbol, suit) {
  if (rank === "J") {
    return (
      '<div class="jack-image-wrap">' +
      '<img class="jack-image" src="../static/jack-card-co.png" alt="Jack card">' +
      '</div>'
     )
  }

  if (rank === "Q") {
     return (
      '<div class="queen-image-wrap">' +
      '<img class="queen-image" src="../static/queen-card.png" 	alt="Queen card">' +
      '</div>'
     );
  }
  if (rank === "K") {
    return (
      '<div class="king-image-wrap">' +
      '<img class="king-image" src="../static/king-card-co.png" alt="King card">' +
      '</div>'
     );
  }

  return '<div class="card-suit">' + suitSymbol + '</div>';
}
async function newGame() {
  const response = await fetch("http://127.0.0.1:5000/new-game", {
    method: "POST"
  });

  const data = await response.json();
  updateGame(data);
}