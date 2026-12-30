const $ = (id) => document.getElementById(id);
const money = (value) => "₦" + Number(value).toLocaleString("en-NG");
let photoData = "";

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function updateCommission() {
  const price = Number($("productPriceInput").value || 0);
  const commission = price * 0.10;
  const farmerReceives = price - commission;

  $("commissionPreview").textContent = price
    ? `If buyer pay ${money(price)}, KAJIAH fee na ${money(commission)}. You go receive ${money(farmerReceives)} after delivery confirmation.`
    : "Enter price to see wetin you go receive after sale.";
}

$("productPriceInput").addEventListener("input", updateCommission);

$("productPhotoInput").addEventListener("change", () => {
  const file = $("productPhotoInput").files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    photoData = reader.result;
    $("photoPreview").src = photoData;
    $("photoPreview").hidden = false;
  };
  reader.readAsDataURL(file);
});

$("sellForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const product = {
    id: Date.now(),
    farmer: $("farmerNameInput").value.trim(),
    name: $("productNameInput").value.trim(),
    price: Number($("productPriceInput").value),
    unit: $("productUnitInput").value,
    quantity: Number($("productQuantityInput").value),
    location: $("productLocationInput").value.trim(),
    category: $("productCategoryInput").value,
    description: $("productDescriptionInput").value.trim(),
    photo: photoData,
    createdAt: new Date().toISOString()
  };

  const products = JSON.parse(localStorage.getItem("kajiahProducts") || "[]");
  products.unshift(product);
  localStorage.setItem("kajiahProducts", JSON.stringify(products));

  showToast("Product posted successfully.");
  setTimeout(() => {
    window.location.href = "index.html#marketplace";
  }, 900);
});

updateCommission();