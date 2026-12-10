/* ===========================================================
   EVENTORA - script.js
   Vanilla JavaScript. No backend: data lives in the array below.
   =========================================================== */

// ---------- 1. DATA ----------
const categories = [
    { name: "Technology", icon: "💻" },
    { name: "Music", icon: "🎵" },
    { name: "Sports", icon: "🏅" },
    { name: "Education", icon: "🎓" },
    { name: "Business", icon: "💼" },
    { name: "Cultural", icon: "🎭" }
];

const events = [
    {
        id: 1, name: "DevSphere Tech Conference", category: "Technology", icon: "🚀", date: "2027-02-12T09:30", location: "Bengaluru Convention Centre",
        description: "A full day of talks on AI, cloud and web development, with live demos and a networking lunch."
    },
    {
        id: 2, name: "Neon Nights Music Festival", category: "Music", icon: "🎸", date: "2027-03-05T18:00", location: "Riverside Open Arena",
        description: "Three stages, twelve bands and a laser-lit finale under the open sky."
    },
    {
        id: 3, name: "City Marathon 2027", category: "Sports", icon: "🏃", date: "2027-03-21T06:00", location: "Central Park Start Line",
        description: "Run the 5K, 10K or full marathon. Medals for every finisher and water stations along the route."
    },
    {
        id: 4, name: "Python for Data Workshop", category: "Education", icon: "📊", date: "2027-04-02T10:00", location: "Online (Zoom)",
        description: "A hands-on webinar where you clean and chart a real dataset using Python and pandas."
    },
    {
        id: 5, name: "Founders Business Summit", category: "Business", icon: "📈", date: "2027-04-18T09:00", location: "Grand Hotel, Mumbai",
        description: "Hear startup founders and investors discuss funding, hiring and growing from first sale to scale."
    },
    {
        id: 6, name: "Rangotsav Cultural Fest", category: "Cultural", icon: "🎨", date: "2027-05-08T16:00", location: "Heritage Grounds, Jaipur",
        description: "Folk dance, street food and craft stalls celebrating regional traditions."
    },
    {
        id: 7, name: "Campus Hackathon 24H", category: "Technology", icon: "⌨️", date: "2027-05-22T08:00", location: "Engineering College Main Hall",
        description: "Teams of four build a working prototype in 24 hours. Mentors, snacks and prizes included."
    },
    {
        id: 8, name: "Unplugged Acoustic Evening", category: "Music", icon: "🎤", date: "2027-06-11T19:30", location: "Lakeview Cafe Stage",
        description: "An intimate live set from local singer-songwriters. Limited seating."
    }
];

// ---------- 2. STATE AND ELEMENT REFERENCES ----------
let activeCategory = "All";
let searchText = "";
let selectedEvent = null;   // event chosen for details or registration
let lastFocusedElement = null;

const eventGrid = document.getElementById("eventGrid");
const noResults = document.getElementById("noResults");
const resultCount = document.getElementById("resultCount");
const chipRow = document.getElementById("chipRow");
const categoryGrid = document.getElementById("categoryGrid");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const detailsModal = document.getElementById("detailsModal");
const registerModal = document.getElementById("registerModal");
const registerForm = document.getElementById("registerForm");
const registerFormView = document.getElementById("registerFormView");
const registerSuccessView = document.getElementById("registerSuccessView");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

// ---------- 3. HELPERS ----------
function formatDate(isoString) {
    return new Date(isoString).toLocaleString("en-US", {
        weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit"
    });
}

function findEventById(id) {
    return events.find(function (event) { return event.id === id; });
}

// ---------- 4. RENDERING ----------
function renderCategories() {
    categoryGrid.innerHTML = categories.map(function (cat) {
        return '<button class="category-card" data-category="' + cat.name + '">' +
            '<span class="icon">' + cat.icon + '</span><span>' + cat.name + '</span></button>';
    }).join("");
}

function renderChips() {
    const names = ["All"].concat(categories.map(function (cat) { return cat.name; }));
    chipRow.innerHTML = names.map(function (name) {
        const activeClass = name === activeCategory ? " active" : "";
        return '<button class="chip' + activeClass + '" data-chip="' + name + '" aria-pressed="' + (name === activeCategory) + '">' + name + '</button>';
    }).join("");
}

function getVisibleEvents() {
    const query = searchText.trim().toLowerCase();
    return events.filter(function (event) {
        const matchesCategory = activeCategory === "All" || event.category === activeCategory;
        const matchesSearch = event.name.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });
}

function renderEvents() {
    const visible = getVisibleEvents();
    eventGrid.innerHTML = visible.map(function (event) {
        return '<article class="event-card">' +
            '<div class="card-banner tint" data-category="' + event.category + '" aria-hidden="true">' + event.icon + '</div>' +
            '<div class="card-body">' +
            '<span class="badge">' + event.category + '</span>' +
            '<h3>' + event.name + '</h3>' +
            '<p class="card-meta">📅 ' + formatDate(event.date) + '</p>' +
            '<p class="card-meta">📍 ' + event.location + '</p>' +
            '<p class="card-desc">' + event.description.split(".")[0] + '.</p>' +
            '<div class="card-actions">' +
            '<button class="btn btn-outline" data-action="details" data-id="' + event.id + '">View Details</button>' +
            '<button class="btn btn-primary" data-action="register" data-id="' + event.id + '">Register</button>' +
            '</div>' +
            '</div></article>';
    }).join("");

    noResults.hidden = visible.length > 0;
    resultCount.textContent = visible.length + (visible.length === 1 ? " event found" : " events found");
}

function setCategory(name) {
    activeCategory = name;
    renderChips();
    renderEvents();
}

// ---------- 5. MODALS ----------
function openModal(modal) {
    lastFocusedElement = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const firstFocusable = modal.querySelector("input, button");
    if (firstFocusable) { firstFocusable.focus(); }
}

function closeModal(modal) {
    modal.hidden = true;
    if (detailsModal.hidden && registerModal.hidden) { document.body.style.overflow = ""; }
    if (lastFocusedElement) { lastFocusedElement.focus(); }
}

function openDetails(eventId) {
    selectedEvent = findEventById(eventId);
    const banner = document.getElementById("detailsBanner");
    banner.className = "modal-banner tint";
    banner.dataset.category = selectedEvent.category;
    banner.textContent = selectedEvent.icon;
    document.getElementById("detailsTitle").textContent = selectedEvent.name;
    document.getElementById("detailsCategory").textContent = selectedEvent.category;
    document.getElementById("detailsDescription").textContent = selectedEvent.description;
    document.getElementById("detailsDate").textContent = formatDate(selectedEvent.date);
    document.getElementById("detailsLocation").textContent = selectedEvent.location;
    openModal(detailsModal);
}

function openRegistration(eventId) {
    selectedEvent = findEventById(eventId);
    registerForm.reset();
    clearErrors();
    registerFormView.hidden = false;
    registerSuccessView.hidden = true;
    document.getElementById("registerEventName").textContent = selectedEvent.name;
    openModal(registerModal);
}

// ---------- 6. FORM VALIDATION ----------
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function showError(inputId, errorId, message) {
    document.getElementById(errorId).textContent = message;
    document.getElementById(inputId).parentElement.classList.toggle("invalid", message !== "");
}

function clearErrors() {
    showError("fullName", "nameError", "");
    showError("email", "emailError", "");
    showError("phone", "phoneError", "");
}

function validateRegistration() {
    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const phoneDigits = phone.replace(/\D/g, "");
    let isValid = true;
    clearErrors();

    if (name.length < 2) { showError("fullName", "nameError", "Enter your full name."); isValid = false; }
    if (email === "") { showError("email", "emailError", "Enter your email address."); isValid = false; }
    else if (!emailPattern.test(email)) { showError("email", "emailError", "Use a format like name@example.com."); isValid = false; }
    if (phone === "") { showError("phone", "phoneError", "Enter your phone number."); isValid = false; }
    else if (!/^\+?[0-9\s\-()]+$/.test(phone) || phoneDigits.length < 10 || phoneDigits.length > 15) {
        showError("phone", "phoneError", "Enter 10 to 15 digits. Spaces, dashes and a leading + are fine."); isValid = false;
    }
    return isValid ? name : null;
}

registerForm.addEventListener("submit", function (submitEvent) {
    submitEvent.preventDefault();
    const name = validateRegistration();
    if (name === null) { return; }
    document.getElementById("successMessage").textContent =
        "Thanks, " + name + ". Your spot for " + selectedEvent.name + " on " + formatDate(selectedEvent.date) + " is confirmed.";
    registerFormView.hidden = true;
    registerSuccessView.hidden = false;
});

// ---------- 7. EVENT LISTENERS ----------
// One click handler for card buttons (event delegation: works for cards added by JS)
eventGrid.addEventListener("click", function (clickEvent) {
    const button = clickEvent.target.closest("button[data-action]");
    if (!button) { return; }
    const id = Number(button.dataset.id);
    if (button.dataset.action === "details") { openDetails(id); } else { openRegistration(id); }
});

chipRow.addEventListener("click", function (clickEvent) {
    const chip = clickEvent.target.closest("[data-chip]");
    if (chip) { setCategory(chip.dataset.chip); }
});

categoryGrid.addEventListener("click", function (clickEvent) {
    const card = clickEvent.target.closest("[data-category]");
    if (!card) { return; }
    setCategory(card.dataset.category);
    document.getElementById("events").scrollIntoView({ behavior: "smooth" });
});

// Live search while typing; form submit also scrolls to the results
searchInput.addEventListener("input", function () { searchText = searchInput.value; renderEvents(); });
searchForm.addEventListener("submit", function (submitEvent) {
    submitEvent.preventDefault();
    searchText = searchInput.value;
    renderEvents();
    document.getElementById("events").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("resetFilters").addEventListener("click", function () {
    searchInput.value = "";
    searchText = "";
    setCategory("All");
});

// "Register" inside the details popup switches to the registration popup
document.getElementById("detailsRegister").addEventListener("click", function () {
    const id = selectedEvent.id;
    detailsModal.hidden = true;
    openRegistration(id);
});

// Close: X / Close buttons, click on dark backdrop, Escape key
[detailsModal, registerModal].forEach(function (modal) {
    modal.addEventListener("click", function (clickEvent) {
        if (clickEvent.target === modal || clickEvent.target.closest("[data-close]")) { closeModal(modal); }
    });
});
document.addEventListener("keydown", function (keyEvent) {
    if (keyEvent.key === "Escape") {
        [detailsModal, registerModal].forEach(function (modal) { if (!modal.hidden) { closeModal(modal); } });
    }
});

// Mobile menu
navToggle.addEventListener("click", function () {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
});
navLinks.addEventListener("click", function (clickEvent) {
    if (clickEvent.target.closest("a")) { navLinks.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); }
});

// ---------- 8. START ----------
renderCategories();
renderChips();
renderEvents();