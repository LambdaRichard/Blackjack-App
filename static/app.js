async function deal() {
  const response = await fetch(""http://127.0.0.1:5000/deal", { method: "POST" });
  const data = await response.json();
  updateGame(data);
}

async function hit() {
  const response = await fetch(""http://127.0.0.1:5000/hit", { method: "POST" });
  const data = await response.json();
  updateGame(data);
}

async function stand() {
  const response = await fetch(""http://127.0.0.1:5000/stand", { method: "POST" });
  const data = await response.json();
  updateGame(data);
}

function updateGame(data) {
  document.getElementById("playerValue").textContent = data.playerValue;
  document.getElementById("dealerValue").textContent = data.dealerValue;
  document.getElementById("status").textContent = data.status;

  renderCards("playerCards", data.player);
  renderCards("dealerCards", data.dealer);
}

function renderCards(elementId, cards) {
  const container = document.getElementById(elementId);
  container.innerHTML = "";

  cards.forEach(function (card) {
    const cardElement = document.createElement("div");
    cardElement.className = "card";

    if (card.rank === "?") {
      cardElement.classList.add("hidden");
      cardElement.textContent = "?";
    } else {
      cardElement.textContent = card.rank + " " + card.suit;
    }

    container.appendChild(cardElement);
  });
}