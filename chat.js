const $ = (id) => document.getElementById(id);

const farmers = [
  { name: "Chika Farms", location: "Nigeria", product: "Premium brown rice", price: 48000, avatar: "C" },
  { name: "Adusei Agro", location: "Ghana", product: "Dried cocoa beans", price: 2400, avatar: "A" },
  { name: "Sunrise Growers", location: "Kenya", product: "Fresh mangoes", price: 3500, avatar: "S" }
];

let currentFarmer = farmers[0];
let agreedTotal = 0;

const money = (value) => "₦" + Number(value).toLocaleString("en-NG");

function renderPeople() {
  $("peopleList").innerHTML = farmers.map((farmer, index) => `
    <button class="person ${farmer.name === currentFarmer.name ? "active" : ""}"
      onclick="selectFarmer(${index})">
      <span class="avatar small">${farmer.avatar}</span>
      <span>
        <strong>${farmer.name}</strong>
        <small>${farmer.product} · ${money(farmer.price)}</small>
      </span>
    </button>
  `).join("");
}

function selectFarmer(index) {
  currentFarmer = farmers[index];
  agreedTotal = 0;

  $("farmerAvatar").textContent = currentFarmer.avatar;
  $("farmerName").textContent = currentFarmer.name;
  $("farmerLocation").textContent = currentFarmer.location;
  $("productName").textContent = currentFarmer.product;
  $("offerProduct").value = currentFarmer.product;
  $("offerPrice").value = currentFarmer.price;
  $("offerQty").value = 1;

  $("messages").innerHTML = "";
  addMessage(`Hello, welcome to ${currentFarmer.name}. Ask me anything about ${currentFarmer.product}.`, "farmer");
  updateDeal();
  updatePayButton();
  renderPeople();
}

function addMessage(text, sender = "buyer") {
  const div = document.createElement("div");
  div.className = `message ${sender}`;
  div.textContent = text;
  $("messages").appendChild(div);
  $("messages").scrollTop = $("messages").scrollHeight;
}

function quickMessage(text) {
  addMessage(text, "buyer");
  setTimeout(() => {
    addMessage("Yes, please confirm quantity and delivery location so we can agree on final price.", "farmer");
  }, 700);
}

$("chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("chatInput").value.trim();
  if (!text) return;

  addMessage(text, "buyer");
  $("chatInput").value = "";

  setTimeout(() => {
    addMessage("Okay, I don see your message. You fit also send offer for the right side.", "farmer");
  }, 700);
});

function updateDeal() {
  const qty = Number($("offerQty").value || 1);
  const price = Number($("offerPrice").value || 0);
  const total = qty * price;
  const fee = total * 0.10;

  $("dealTotal").textContent = money(total);
  $("dealFee").textContent = money(fee);
  $("dealFarmer").textContent = money(total - fee);
  return { qty, price, total };
}

$("offerQty").addEventListener("input", updateDeal);
$("offerPrice").addEventListener("input", updateDeal);

function updatePayButton() {
  const button = $("payNowButton");
  const product = encodeURIComponent($("offerProduct").value);
  const qty = Number($("offerQty").value || 1);

  if (agreedTotal > 0) {
    button.href = `payment.html?product=${product}&amount=${agreedTotal}&quantity=${qty}`;
    button.textContent = `Pay ${money(agreedTotal)}`;
    button.classList.remove("disabled");
  } else {
    button.href = "#";
    button.textContent = "Pay after offer accepted";
    button.classList.add("disabled");
  }
}

$("payNowButton").addEventListener("click", (event) => {
  if (!agreedTotal) {
    event.preventDefault();
    alert("Farmer never accept offer yet. Send offer first.");
  }
});

$("sendOffer").addEventListener("click", () => {
  const { qty, price, total } = updateDeal();
  const product = $("offerProduct").value.trim();

  if (!product || !price || !qty) {
    alert("Enter product, quantity and price.");
    return;
  }

  agreedTotal = 0;
  updatePayButton();

  const card = document.createElement("div");
  card.className = "offer-card";
  card.innerHTML = `
    <strong>Offer sent</strong>
    <p>${product}</p>
    <p>${money(price)} × ${qty} = <b>${money(total)}</b></p>
    <small>Waiting for farmer response...</small>

    <div class="offer-actions">
      <button type="button" class="accept-offer">Accept</button>
      <button type="button" class="counter-offer">Counter</button>
      <button type="button" class="decline-offer">Decline</button>
    </div>

    <div class="counter-box" hidden>
      <input type="number" class="counter-price" placeholder="Farmer counter price">
      <button type="button" class="send-counter">Send counter</button>
    </div>
  `;

  $("messages").appendChild(card);
  $("messages").scrollTop = $("messages").scrollHeight;

  card.querySelector(".accept-offer").onclick = () => {
    agreedTotal = total;
    card.querySelector("small").textContent = "Farmer accepted this offer. Buyer can pay now.";
    card.querySelector(".offer-actions").remove();
    updatePayButton();
    addMessage(`I accept your offer of ${money(total)}. You can pay through KAJIAH now.`, "farmer");
  };

  card.querySelector(".decline-offer").onclick = () => {
    agreedTotal = 0;
    card.querySelector("small").textContent = "Farmer declined this offer.";
    card.querySelector(".offer-actions").remove();
    updatePayButton();
    addMessage("Sorry, I cannot accept that price. Please increase your offer.", "farmer");
  };

  card.querySelector(".counter-offer").onclick = () => {
    card.querySelector(".counter-box").hidden = false;
  };

  card.querySelector(".send-counter").onclick = () => {
    const counterPrice = Number(card.querySelector(".counter-price").value);
    if (!counterPrice) return alert("Enter counter price.");

    const counterTotal = counterPrice * qty;
    $("offerPrice").value = counterPrice;
    updateDeal();

    card.querySelector("small").textContent =
      `Farmer countered: ${money(counterPrice)} × ${qty} = ${money(counterTotal)}. Buyer should send new offer to accept.`;
    card.querySelector(".offer-actions").remove();
    card.querySelector(".counter-box").remove();

    addMessage(`My counter price is ${money(counterPrice)} per unit. Total is ${money(counterTotal)}.`, "farmer");
  };
});

$("searchChat").addEventListener("input", (event) => {
  const term = event.target.value.toLowerCase();
  document.querySelectorAll("#peopleList .person").forEach((item) => {
    item.style.display = item.textContent.toLowerCase().includes(term) ? "" : "none";
  });
});

renderPeople();
selectFarmer(0);