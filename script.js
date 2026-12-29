const $ = (id) => document.getElementById(id);

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

$("sellButton").addEventListener("click", () => {
  showToast("Seller registration will be available when the backend is connected.");
});

$("heroSell").addEventListener("click", () => {
  showToast("Seller registration will be available when the backend is connected.");
});

function filterProducts() {
  const term = $("searchInput").value.trim().toLowerCase();
  const category = $("categoryFilter").value;
  let visible = 0;

  document.querySelectorAll(".product-card").forEach(card => {
    const matchesTerm =
      card.dataset.search.includes(term) ||
      card.querySelector("h3").textContent.toLowerCase().includes(term);

    const matchesCategory =
      category === "all" || card.dataset.category === category;

    card.hidden = !(matchesTerm && matchesCategory);
    if (!card.hidden) visible++;
  });

  $("emptyState").hidden = visible !== 0;
}

$("searchButton").addEventListener("click", filterProducts);
$("searchInput").addEventListener("input", filterProducts);
$("categoryFilter").addEventListener("change", filterProducts);

// Connect every Contact seller button to chat.html
document.querySelectorAll(".buy-button").forEach(button => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    const sellerText = card.querySelector(".seller").textContent;
    const [seller, location] = sellerText.split("·").map(text => text.trim());

    const params = new URLSearchParams({
      product: button.dataset.product,
      price: button.dataset.price,
      seller: seller,
      location: location || ""
    });

    window.location.href = `chat.html?${params.toString()}`;
  });
});