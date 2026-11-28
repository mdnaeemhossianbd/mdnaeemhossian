const CARD_URL = "https://mdnaeemhossian.vercel.app/";
const html = document.documentElement;
const toast = document.getElementById("toast");
const dialog = document.getElementById("qrDialog");
const qrDisplay = document.getElementById("qrDisplay");
const qrStatus = document.getElementById("qrStatus");
const languageToggle = document.getElementById("languageToggle");
const themeToggle = document.getElementById("themeToggle");
const qrButton = document.getElementById("showQr");

const messages = {
  en: {
    saved: "Contact saved to your downloads.",
    copied: "Link copied to clipboard.",
    copyFailed: "Could not copy. Select and copy this link:",
    qrError: "QR code could not load. You can still share or copy the card link.",
    themeLight: "Switch to light theme",
    themeDark: "Switch to dark theme",
  },
  ar: {
    saved: "تم حفظ جهة الاتصال في التنزيلات.",
    copied: "تم نسخ الرابط.",
    copyFailed: "تعذر نسخ الرابط. حدّد هذا الرابط وانسخه:",
    qrError: "تعذر تحميل رمز QR. لا يزال بإمكانك مشاركة رابط البطاقة أو نسخه.",
    themeLight: "التبديل إلى الوضع الفاتح",
    themeDark: "التبديل إلى الوضع الداكن",
  },
};

let language = "en";
let qrLibraryPromise;
let qrFailed = false;
let toastTimeout;

function showToast(message) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add("visible");
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 5000);
}

function setLanguage() {
  language = language === "en" ? "ar" : "en";
  html.lang = language;
  html.dir = language === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-en][data-ar]").forEach((element) => {
    element.textContent = element.dataset[language];
  });

  languageToggle.textContent = language === "ar" ? "English" : "العربية";
  languageToggle.setAttribute(
    "aria-label",
    language === "ar" ? "Switch to English" : "Switch to Arabic",
  );
  document
    .querySelector(".quick-actions")
    .setAttribute(
      "aria-label",
      language === "ar" ? "خيارات التواصل السريع" : "Quick contact actions",
    );

  if (qrFailed) qrStatus.textContent = messages[language].qrError;
  updateThemeLabel();
}

function updateThemeLabel() {
  const isDark = html.dataset.theme === "dark";
  const label = messages[language][isDark ? "themeLight" : "themeDark"];

  themeToggle.setAttribute("aria-label", label);
  themeToggle.title = label;
  document.getElementById("themeIcon").textContent = isDark ? "☼" : "◐";
  document.querySelector('meta[name="theme-color"]').content = isDark
    ? "#141a17"
    : "#f7f5ef";
}

function saveVCard() {
  const fields = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "FN:MD Naeem Hossian",
    "N:Hossian;MD Naeem;;;",
    "TITLE:Digital Creator",
    "EMAIL;TYPE=INTERNET:habitsk50@gmail.com",
    "TEL;TYPE=CELL:+966530276278",
    "ADR;TYPE=WORK:;;;;Taif;;Saudi Arabia",
    "URL:https://mdnaeemhossian.vercel.app/",
    "NOTE:YouTube creator, storyteller and creative mind.",
    "END:VCARD",
  ];
  const file = new Blob([fields.join("\r\n")], {
    type: "text/vcard;charset=utf-8",
  });
  const fileUrl = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = fileUrl;
  link.download = "MD_Naeem_Hossian.vcf";
  link.hidden = true;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
  showToast(messages[language].saved);
}

async function copyCardLink() {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(CARD_URL);
    } else {
      const input = document.createElement("textarea");
      input.value = CARD_URL;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      const copied = document.execCommand("copy");
      input.remove();

      if (!copied) throw new Error("The browser could not copy the card link.");
    }

    showToast(messages[language].copied);
  } catch {
    showToast(`${messages[language].copyFailed} ${CARD_URL}`);
  }
}

async function shareCard() {
  if (navigator.share) {
    try {
      await navigator.share({
        title: "MD Naeem Hossian — Digital Creator",
        text: "Connect with me through my digital card.",
        url: CARD_URL,
      });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  await copyCardLink();
}

function loadQrLibrary() {
  if (window.QRCode) return Promise.resolve();
  if (qrLibraryPromise) return qrLibraryPromise;

  qrLibraryPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
    script.async = true;
    script.onload = () => {
      if (window.QRCode) {
        resolve();
      } else {
        reject(new Error("The QR code library did not load correctly."));
      }
    };
    script.onerror = () => reject(new Error("The QR code library could not be downloaded."));
    document.head.appendChild(script);
  });

  qrLibraryPromise = qrLibraryPromise.catch((error) => {
    qrLibraryPromise = undefined;
    throw error;
  });
  return qrLibraryPromise;
}

async function openQr() {
  dialog.showModal();
  if (qrDisplay.querySelector("canvas, img")) return;

  qrFailed = false;
  qrStatus.textContent =
    language === "ar" ? "جارٍ إعداد رمز QR…" : "Preparing QR code…";

  try {
    await loadQrLibrary();
    new window.QRCode(qrDisplay, {
      text: CARD_URL,
      width: 220,
      height: 220,
      colorDark: "#171b19",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.M,
    });
    qrStatus.remove();
  } catch {
    qrFailed = true;
    qrStatus.textContent = messages[language].qrError;
  }
}

languageToggle.addEventListener("click", setLanguage);
themeToggle.addEventListener("click", () => {
  html.dataset.theme = html.dataset.theme === "dark" ? "light" : "dark";
  updateThemeLabel();
});
document.getElementById("saveContact").addEventListener("click", saveVCard);
document.getElementById("saveContactBottom").addEventListener("click", saveVCard);
document.getElementById("shareCard").addEventListener("click", shareCard);
qrButton.addEventListener("click", openQr);
document.getElementById("copyCardLink").addEventListener("click", copyCardLink);
document.getElementById("closeQr").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => qrButton.focus());
document.getElementById("year").textContent = new Date().getFullYear();

if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
  html.dataset.theme = "dark";
}
updateThemeLabel();
