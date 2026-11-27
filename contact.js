// Apna WhatsApp number yahan daalo (country code ke saath, bina + ke)
const WHATSAPP_NUMBER = "917070577569";

const form = document.getElementById("contactForm");
const msgBox = document.getElementById("formMsg");
const searchBox = document.getElementById("searchBox");

// WhatsApp button link
document.getElementById("waBtn").href =
  "https://wa.me/" + WHATSAPP_NUMBER + "?text=" +
  encodeURIComponent("Hello ServSite, mujhe help chahiye.");

// Mobile menu
document.getElementById("menuToggle").addEventListener("click", function () {
  document.getElementById("navRight").classList.toggle("open");
});

// Search box: Enter dabane par services section par bhej do
searchBox.addEventListener("keydown", function (e) {
  if (e.key === "Enter" && searchBox.value.trim() !== "") {
    window.location.href = "index.html?search=" +
      encodeURIComponent(searchBox.value.trim()) + "#services";
  }
});

function showMessage(text, type) {
  msgBox.textContent = text;
  msgBox.className = "form-msg " + type;
}

// Form submit
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const mobile = document.getElementById("mobile").value.trim();
  const email = document.getElementById("email").value.trim();
  const service = document.getElementById("service").value;
  const message = document.getElementById("message").value.trim();

  if (!name || !mobile || !message) {
    showMessage("Name, mobile number aur message bharna zaroori hai.", "error");
    return;
  }

  if (!/^[6-9]\d{9}$/.test(mobile)) {
    showMessage("Sahi 10-digit mobile number daalein.", "error");
    return;
  }

  const text =
    "New enquiry from ServSite\n" +
    "Name: " + name + "\n" +
    "Mobile: " + mobile + "\n" +
    (email ? "Email: " + email + "\n" : "") +
    "Service: " + service + "\n" +
    "Message: " + message;

  window.open(
    "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text),
    "_blank"
  );

  showMessage("WhatsApp khul raha hai. Wahan Send dabayein.", "ok");
  form.reset();
});
