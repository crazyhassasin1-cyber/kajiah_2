const farmers = [
  {name:"Chika Farms", location:"Nigeria", product:"Premium brown rice", price:48000, last:"Can you confirm the quantity?"},
  {name:"Adusei Agro", location:"Ghana", product:"Dried cocoa beans", price:2400, last:"Thank you for your enquiry."},
  {name:"Sunrise Growers", location:"Kenya", product:"Fresh mangoes", price:3500, last:"The mangoes are ready this week."},
  {name:"GreenRow Co-op", location:"Netherlands", product:"Vine tomatoes", price:22, last:"We can discuss delivery here."}
];

let currentFarmer = farmers[0];
const $ = id => document.getElementById(id);
const money = n => Number(n).toLocaleString();

function timeNow(){
  return new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
}

function renderPeople(){
  const term = $("searchChat").value.toLowerCase();

  $("peopleList").innerHTML = farmers
    .filter(f => f.name.toLowerCase().includes(term))
    .map(f => `
      <button class="person ${f.name === currentFarmer.name ? "active" : ""}" onclick="selectFarmer('${f.name}')">
        <span class="avatar">${f.name[0]}</span>
        <span><strong>${f.name}</strong><small>${f.last}</small></span>
      </button>
    `).join("");
}

function addMessage(text, type = "received"){
  $("messages").innerHTML += `
    <div class="message ${type}">${text}<small>${timeNow()}</small></div>
  `;
  $("messages").scrollTop = $("messages").scrollHeight;
}

function openConversation(farmer){
  currentFarmer = farmer;

  $("farmerName").textContent = farmer.name;
  $("farmerLocation").textContent = farmer.location;
  $("farmerAvatar").textContent = farmer.name[0];
  $("productName").textContent = farmer.product;
  $("offerProduct").value = farmer.product;
  $("offerPrice").value = farmer.price;

  $("messages").innerHTML = "";
  addMessage(`Hello, welcome to ${farmer.name}. You are asking about ${farmer.product}. Please confirm the quantity and delivery location you need.`);

  renderPeople();
  calculateOffer();
}

function selectFarmer(name){
  const farmer = farmers.find(f => f.name === name);
  if (farmer) openConversation(farmer);
}

function farmerReply(){
  const typing = document.createElement("p");
  typing.className = "typing";
  typing.textContent = currentFarmer.name + " is typing...";
  $("messages").appendChild(typing);
  $("messages").scrollTop = $("messages").scrollHeight;

  setTimeout(() => {
    typing.remove();
    addMessage("Noted. I will confirm the exact quality, quantity and delivery date here before any payment. Please do not pay outside KAJIAH.");
  }, 1200);
}

function sendText(text){
  if(!text.trim()) return;
  addMessage(text, "sent");
  farmerReply();
}

function quickMessage(text){
  sendText(text);
}

$("chatForm").addEventListener("submit", e => {
  e.preventDefault();
  sendText($("chatInput").value);
  $("chatInput").value = "";
});

$("searchChat").addEventListener("input", renderPeople);

function calculateOffer(){
  const total = Number($("offerQty").value || 0) * Number($("offerPrice").value || 0);
  $("dealTotal").textContent = money(total);
  $("dealFee").textContent = money(total * 0.10);
  $("dealFarmer").textContent = money(total * 0.90);
}

["offerQty","offerPrice"].forEach(id => {
  $(id).addEventListener("input", calculateOffer);
});

$("sendOffer").addEventListener("click", () => {
  const total = Number($("offerQty").value) * Number($("offerPrice").value);
  sendText(`Offer: I want ${$("offerQty").value} x ${$("offerProduct").value} for ${money(total)} total. Please confirm if you accept.`);
});

// Read the product clicked on index.html
const params = new URLSearchParams(location.search);

if (params.get("product")) {
  openConversation({
    name: params.get("seller") || "KAJIAH Farmer",
    location: params.get("location") || "Worldwide",
    product: params.get("product"),
    price: Number(params.get("price")) || 0,
    last: "New conversation"
  });
} else {
  openConversation(farmers[0]);
}