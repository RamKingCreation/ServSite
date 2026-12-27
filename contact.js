// WhatsApp number (with country code, without +)
const WHATSAPP_NUMBER = "917070577569";

const form = document.getElementById("contactForm");
const msgBox = document.getElementById("formMsg");
const waBtn = document.getElementById("waBtn");

// WhatsApp quick chat button
if (waBtn) {
  waBtn.href =
    "https://wa.me/" + WHATSAPP_NUMBER + "?text=" +
    encodeURIComponent("Hello ServSite, I need help with a service.");
  waBtn.setAttribute("rel", "noopener noreferrer");
}

function showMessage(text, type) {
  if (!msgBox) return;
  msgBox.textContent = text;
  msgBox.className = "form-msg " + type;
}

if (form) {
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = (document.getElementById("name")?.value || "").trim();
    const mobile = (document.getElementById("mobile")?.value || "").trim();
    const email = (document.getElementById("email")?.value || "").trim();
    const service = document.getElementById("service")?.value || "General Enquiry";
    const message = (document.getElementById("message")?.value || "").trim();

    if (!name || !mobile || !message) {
      showMessage("Please fill in your name, mobile number, and message.", "error");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      showMessage("Please enter a valid 10-digit Indian mobile number.", "error");
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage("Please enter a valid email address.", "error");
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
      "_blank",
      "noopener,noreferrer"
    );

    showMessage("Opening WhatsApp. Please tap Send to submit your enquiry.", "ok");
    form.reset();
  });
}
