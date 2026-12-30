const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);

const product = params.get("product") || "Farm product";
const farmer = params.get("farmer") || "Verified farmer";
const quantity = Number(params.get("quantity") || 1);
const unitPrice = Number(
  params.get("unitPrice") ||
  (Number(params.get("amount") || 0) / quantity)
);

const money = (value) => "₦" + Number(value).toLocaleString("en-NG");

let productTotal = 0;
let deliveryFee = 0;
let grandTotal = 0;
let fintechConfirmed = false;

const providerInfo = {
  paystack:{title:"Pay with Paystack",text:"Secure Paystack checkout will open for card, transfer or USSD.",logo:"P",color:"#00c3f7"},
  flutterwave:{title:"Pay with Flutterwave",text:"Secure Flutterwave checkout will open to complete payment.",logo:"F",color:"#f5a623"},
  opay:{title:"Pay with OPay",text:"Enter your OPay number. Amount don fix already.",logo:"O",color:"#1dcf9f"},
  palmpay:{title:"Pay with PalmPay",text:"Enter your PalmPay number. Amount don fix already.",logo:"P",color:"#6c3df4"},
  moniepoint:{title:"Pay with Moniepoint",text:"Enter your Moniepoint account number. Amount don fix already.",logo:"M",color:"#0357ee"},
  card:{title:"Pay with debit card",text:"Enter card details. Amount don fix already.",logo:"▣",color:"#174c37"}
};

const walletMethods = {
  opay:{name:"OPay",placeholder:"e.g. OPay number: 0803 123 4567"},
  palmpay:{name:"PalmPay",placeholder:"e.g. PalmPay number: 0803 123 4567"},
  moniepoint:{name:"Moniepoint",placeholder:"e.g. Moniepoint account: 0123456789"}
};

function selectedPaymentMethod() {
  return $("fintechDropdown").value;
}

function calculatePayment() {
  const deliveryValue = $("deliveryOption").value;

  productTotal = unitPrice * quantity;
  deliveryFee = deliveryValue === "outside" ? 0 : Number(deliveryValue);
  grandTotal = productTotal + deliveryFee;

  const commission = productTotal * 0.10;
  const sellerAmount = productTotal - commission;

  $("productName").textContent = product;
  $("farmerName").textContent = farmer;
  $("unitPriceAmount").textContent = money(unitPrice);
  $("quantityAmount").textContent = quantity;
  $("productAmount").textContent = money(productTotal);
  $("deliveryAmount").textContent =
    deliveryValue === "outside" ? "To confirm" : money(deliveryFee);
  $("commissionAmount").textContent = money(commission);
  $("sellerAmount").textContent = money(sellerAmount);
  $("totalAmount").textContent = money(grandTotal);

  $("appAmountPreview").textContent = money(grandTotal);
  $("appProductPreview").textContent = `${product} × ${quantity}`;
  $("appFarmerPreview").textContent = money(sellerAmount);
  $("appFeePreview").textContent = money(commission);

  $("walletAmount").value = money(grandTotal);
  $("cardAmount").value = money(grandTotal);
  $("gatewayAmount").value = money(grandTotal);

  $("payButton").textContent = grandTotal ? `Pay ${money(grandTotal)}` : "Pay now";
  $("deliveryWarning").hidden = deliveryValue !== "outside";
  $("payButton").disabled = deliveryValue === "outside" || !grandTotal;
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function openFintechPopup() {
  const method = selectedPaymentMethod();
  if (!method) return;

  fintechConfirmed = false;
  $("selectedFintech").hidden = true;

  $("providerTitle").textContent = providerInfo[method].title;
  $("providerText").textContent = providerInfo[method].text;
  $("modalLogo").textContent = providerInfo[method].logo;
  $("modalLogo").style.background = providerInfo[method].color;

  $("cardFields").hidden = method !== "card";
  $("gatewayFields").hidden = !["paystack","flutterwave"].includes(method);

  const wallet = walletMethods[method];
  $("walletFields").hidden = !wallet;

  if (wallet) {
    $("walletLabel").textContent = `${wallet.name} account number`;
    $("walletAccount").placeholder = wallet.placeholder;
    $("walletAmount").value = money(grandTotal);
    $("walletNote").textContent =
      `You will enter PIN/password inside ${wallet.name}. KAJIAH will never ask for your password.`;
    $("confirmFintech").textContent =
      `Continue to ${wallet.name} · ${money(grandTotal)}`;
  } else {
    $("gatewayAmount").value = money(grandTotal);
    $("cardAmount").value = money(grandTotal);
    $("gatewayNote").textContent =
      `Secure checkout will open for ${money(grandTotal)}.`;
    $("confirmFintech").textContent =
      `Continue · ${money(grandTotal)}`;
  }

  $("fintechModal").hidden = false;
}

function startFintechRedirect() {
  const method = selectedPaymentMethod();
  const providerName = providerInfo[method].title.replace("Pay with ", "");

  fintechConfirmed = true;
  $("fintechModal").hidden = true;

  $("redirectLogo").textContent = providerInfo[method].logo;
  $("redirectLogo").style.background = providerInfo[method].color;
  $("redirectTitle").textContent = `Redirecting to ${providerName}...`;
  $("redirectText").textContent =
    `Please wait. You will approve ${money(grandTotal)} inside ${providerName}.`;
  $("redirectAmount").textContent = money(grandTotal);
  $("redirectScreen").hidden = false;

  const orderId = "KJ-" + Date.now().toString().slice(-8);

  setTimeout(() => {
    const query = new URLSearchParams({
      order: orderId,
      product,
      farmer,
      quantity,
      amount: grandTotal,
      method: providerName
    });

    window.location.href = `success.html?${query.toString()}`;
  }, 2200);
}

$("deliveryOption").addEventListener("change", calculatePayment);
$("fintechDropdown").addEventListener("change", openFintechPopup);

$("closeFintechModal").addEventListener("click", () => {
  $("fintechModal").hidden = true;
});

$("fintechModal").addEventListener("click", (event) => {
  if (event.target === $("fintechModal")) {
    $("fintechModal").hidden = true;
  }
});

$("confirmFintech").addEventListener("click", () => {
  const method = selectedPaymentMethod();

  if (!method) {
    showToast("Select fintech app first.");
    return;
  }

  if (!grandTotal) {
    showToast("No product selected.");
    return;
  }

  if (walletMethods[method]) {
    const account = $("walletAccount").value.replace(/\s/g, "");
    if (account && !/^\d{10,11}$/.test(account)) {
      showToast("Enter correct 10 or 11 digit account/phone number.");
      $("walletAccount").focus();
      return;
    }
  }

  if (method === "card") {
    const number = $("cardNumber").value.replace(/\s/g, "");
    if (number.length < 16 || !$("cardExpiry").value || $("cardCvv").value.length < 3) {
      showToast("Enter complete card details.");
      return;
    }
  }

  startFintechRedirect();
});

$("paymentForm").addEventListener("submit", (event) => {
  event.preventDefault();

  if (!selectedPaymentMethod()) {
    showToast("Select fintech app first.");
    $("fintechDropdown").focus();
    return;
  }

  if (!grandTotal) {
    showToast("No product selected.");
    return;
  }

  if (!fintechConfirmed) {
    openFintechPopup();
    return;
  }

  startFintechRedirect();
});

const cardNumber = $("cardNumber");
const cardExpiry = $("cardExpiry");
const buyerName = $("buyerName");

cardNumber.addEventListener("input", () => {
  let value = cardNumber.value.replace(/\D/g, "").slice(0, 16);
  cardNumber.value = value.replace(/(.{4})/g, "$1 ").trim();
  $("cardNumberPreview").textContent =
    cardNumber.value || "•••• •••• •••• ••••";
});

cardExpiry.addEventListener("input", () => {
  let value = cardExpiry.value.replace(/\D/g, "").slice(0, 4);
  if (value.length > 2) value = value.slice(0, 2) + "/" + value.slice(2);
  cardExpiry.value = value;
  $("cardExpiryPreview").textContent = value || "MM/YY";
});

buyerName.addEventListener("input", () => {
  $("cardNamePreview").textContent =
    buyerName.value.trim().toUpperCase() || "YOUR NAME";
});

calculatePayment();