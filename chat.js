const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);

const product = params.get("product") || "Farm product";
const farmer = params.get("farmer") || "Verified farmer";
const unitPrice = Number(params.get("unitPrice") || params.get("price") || params.get("amount") || 0);
const quantity = Number(params.get("quantity") || 1);

const money = (value) => "₦" + Number(value).toLocaleString("en-NG");

$("chatFarmerName").textContent = farmer;
$("farmerAvatar").textContent = farmer.trim().charAt(0).toUpperCase() || "F";
$("chatProductName").textContent = product;
$("chatProductMeta").textContent = `${money(unitPrice)} · Available`;
$("offerQuantity").value = quantity;
$("offerPrice").value = unitPrice || "";

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function updateOfferTotal() {
  const qty = Number($("offerQuantity").value || 0);
  const price = Number($("offerPrice").value || 0);
  $("offerTotal").textContent = `Total: ${money(qty * price)}`;
}

function addMessage(text, type = "buyer") {
  const box = document.createElement("div");
  box.className = `message ${type}-message`;
  box.innerHTML = `<p></p><small>${type === "buyer" ? "You" : type === "warning" ? "KAJIAH Safety" : "Farmer"}</small>`;
  box.querySelector("p").textContent = text;
  $("chatMessages").appendChild(box);
  $("chatMessages").scrollTop = $("chatMessages").scrollHeight;
}

function checkScam(text) {
  const lower = text.toLowerCase();
  const riskyWords = ["pay to my", "send to my", "my opay", "my palmpay", "account number", "transfer to"];
  const hasLongNumber = /\d{10,11}/.test(text.replace(/\s/g, ""));
  return hasLongNumber || riskyWords.some((word) => lower.includes(word));
}

function farmerReply(text) {
  const lower = text.toLowerCase();
  let reply = "Okay, I don hear you. We fit agree price and delivery here, then pay through KAJIAH escrow.";

  if (lower.includes("available")) reply = "Yes, e still available. How many you need?";
  if (lower.includes("last price")) reply = `My last price na ${money(unitPrice)}. If you buy plenty, we fit talk small discount.`;
  if (lower.includes("deliver")) reply = "Yes, I fit deliver. Tell me your area make we agree delivery fee.";
  if (lower.includes("how many")) reply = "Plenty still remain for farm. Tell me quantity wey you need.";
  if (lower.includes("offer")) reply = "I see your offer. If e okay, click Pay with KAJIAH make money enter escrow.";

  setTimeout(() => addMessage(reply, "farmer"), 700);
}

document.querySelectorAll(".quick-replies button").forEach((button) => {
  button.addEventListener("click", () => {
    const text = button.textContent.trim();
    addMessage(text, "buyer");
    farmerReply(text);
  });
});

$("chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("chatInput").value.trim();
  if (!text) return;

  addMessage(text, "buyer");
  $("chatInput").value = "";

  if (checkScam(text)) {
    addMessage("Warning: Do not pay to personal account. Use Pay with KAJIAH so your money go dey escrow.", "warning");
    return;
  }

  farmerReply(text);
});

$("sendOfferBtn").addEventListener("click", () => {
  const qty = Number($("offerQuantity").value || 0);
  const price = Number($("offerPrice").value || 0);

  if (!qty || !price) {
    showToast("Enter quantity and agreed unit price.");
    return;
  }

  const text = `Offer: I wan buy ${qty} × ${product} at ${money(price)} each. Total ${money(qty * price)}.`;
  addMessage(text, "buyer");
  farmerReply("offer");
});

$("payNowBtn").addEventListener("click", () => {
  const qty = Number($("offerQuantity").value || quantity);
  const price = Number($("offerPrice").value || unitPrice);

  if (!qty || !price) {
    showToast("Enter quantity and agreed price first.");
    return;
  }

  const query = new URLSearchParams({
    product,
    farmer,
    quantity: qty,
    unitPrice: price
  });

  window.location.href = `payment.html?${query.toString()}`;
});

$("photoBtn").addEventListener("click", () => {
  showToast("Photo upload go connect later.");
});

$("voiceBtn").addEventListener("click", () => {
  showToast("Voice note go connect later.");
});

$("offerQuantity").addEventListener("input", updateOfferTotal);
$("offerPrice").addEventListener("input", updateOfferTotal);
updateOfferTotal();