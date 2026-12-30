const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);

const orderId = params.get("order") || "KJ-00000000";
const product = params.get("product") || "Farm product";
const farmer = params.get("farmer") || "Verified farmer";
const quantity = params.get("quantity") || "1";
const method = params.get("method") || "Fintech";
const amount = Number(params.get("amount") || 0);

const statuses = [
  "Payment received",
  "Farmer preparing order",
  "Order dispatched",
  "Out for delivery",
  "Delivered"
];

let currentStatus = Number(localStorage.getItem(`kajiah-status-${orderId}`) || 0);

function makeDeliveryCode(order) {
  let total = 0;
  for (const char of order) total += char.charCodeAt(0);
  return String(1000 + (total * 37) % 9000);
}

const deliveryCode = makeDeliveryCode(orderId);

$("trackOrderId").textContent = orderId;
$("trackProduct").textContent = product;
$("trackFarmer").textContent = farmer;
$("trackQuantity").textContent = quantity;
$("trackMethod").textContent = method;
$("trackAmount").textContent = "₦" + amount.toLocaleString("en-NG");
$("deliveryCode").textContent = deliveryCode;

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function renderTracking() {
  document.querySelectorAll(".tracking-step").forEach((step, index) => {
    step.classList.toggle("done", index < currentStatus);
    step.classList.toggle("active", index === currentStatus);

    const dot = step.querySelector(".tracking-dot");
    dot.textContent = index < currentStatus ? "✓" : index + 1;
  });

  $("trackingStatus").textContent = `Status: ${statuses[currentStatus]}`;
  $("confirmBox").hidden = currentStatus !== 4;
  $("advanceStatus").hidden = currentStatus >= 4;

  localStorage.setItem(`kajiah-status-${orderId}`, currentStatus);
}

$("advanceStatus").addEventListener("click", () => {
  if (currentStatus < 4) {
    currentStatus++;
    renderTracking();
    showToast(statuses[currentStatus]);
  }
});

$("confirmDeliveryBtn").addEventListener("click", () => {
  if ($("confirmCodeInput").value.trim() !== deliveryCode) {
    showToast("Wrong delivery code.");
    return;
  }

  document.querySelectorAll(".tracking-step").forEach((step) => {
    step.classList.add("done");
    step.classList.remove("active");
    step.querySelector(".tracking-dot").textContent = "✓";
  });

  $("trackingStatus").textContent = "Status: Delivery confirmed";
  $("trackingNote").textContent =
    "Delivery confirmed. Farmer payment released: 90% to farmer, 10% KAJIAH fee.";
  $("confirmBox").hidden = true;
  showToast("Delivery confirmed. Payment released to farmer.");
});

$("reportProblemBtn").addEventListener("click", () => {
  $("trackingNote").textContent =
    "Problem reported. KAJIAH support go review before releasing escrow money.";
  showToast("Problem reported. Escrow money still protected.");
});

renderTracking();