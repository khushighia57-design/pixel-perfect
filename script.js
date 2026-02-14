let selectedSource = null;
let selectedDestination = null;

const sourceInput = document.getElementById("sourceInput");
const destinationInput = document.getElementById("destinationInput");
const findRouteBtn = document.getElementById("findRouteBtn");
// ===== CAMPUS LOCATIONS DATABASE =====
const campusLocations = [
  {
    id: 1,
    name: "Main Library",
    category: "Academic",
    description: "Modern library with extensive research materials, digital labs, and quiet study zones.",
    hours: "8:00 AM - 10:00 PM",
    image: "assets/bg06.jpg",
    x: 30,
    y: 25,
    nearby: [2, 3, 5],
    visitors: 1200
  },
  {
    id: 2,
    name: "Student Cafeteria",
    category: "Food",
    description: "Affordable and tasty meals for students. Multiple cuisines and dietary options available.",
    hours: "7:00 AM - 9:00 PM",
    image: "assets/mess.jpg",
    x: 60,
    y: 55,
    nearby: [1, 4, 6],
    visitors: 2000
  },
  {
    id: 3,
    name: "Central Auditorium",
    category: "Event",
    description: "Capacity 500+ for seminars, hackathons, cultural events and academic workshops.",
    hours: "9:00 AM - 6:00 PM",
    image: "assets/Auditorium_IIT_Mandi.jpg",
    x: 45,
    y: 70,
    nearby: [1, 5, 6],
    visitors: 900
  },
  {
    id: 4,
    name: "Sports Complex",
    category: "Recreation",
    description: "Complete indoor and outdoor sports facilities including gym, courts, and tracks.",
    hours: "6:00 AM - 10:00 PM",
    image: "assets/ground_image.png",
    x: 75,
    y: 45,
    nearby: [2, 6],
    visitors: 1500
  },
  {
    id: 5,
    name: "Computer Labs",
    category: "Labs",
    description: "State-of-the-art computer labs with latest software and high-speed internet.",
    hours: "8:00 AM - 11:00 PM",
    image: "assets/1745580481php1zambB.jpeg",
    x: 50,
    y: 30,
    nearby: [1, 3, 6],
    visitors: 1100
  },
  {
    id: 6,
    name: "Student Services",
    category: "Services",
    description: "Administrative services including registration, counseling, and student support.",
    hours: "9:00 AM - 5:00 PM",
    image: "assets/5c0d17fb063f1b313dec9bc40b3d2304.jpg",
    x: 40,
    y: 45,
    nearby: [1, 2, 3, 4, 5],
    visitors: 800
  }
];

// ===== CATEGORY COLORS =====
const categoryColors = {
  "Academic": "#2563eb",
  "Food": "#16a34a",
  "Event": "#9333ea",
  "Recreation": "#f97316",
  "Labs": "#06b6d4",
  "Services": "#ec4899"
};

// ===== STATE VARIABLES =====
let selectedLocation = null;
let currentFilter = null;
let highlightedSuggestionIndex = -1;
let isAnimating = false;

// ===== INITIALIZATION =====
document.addEventListener("DOMContentLoaded", () => {
  setupAutocomplete();
  setupEventListeners();
  renderCategoryFilters();
  renderMostVisited();
  renderMarkers();
  loadTheme();
});

// ===== AUTOCOMPLETE SETUP =====
function setupAutocomplete() {
  const startInput = document.getElementById("startLocation");
  const endInput = document.getElementById("endLocation");

  // ensure typing triggers resolution and button state updates
  startInput.addEventListener("input", (e) => { handleAutocompleteInput(e, "start"); enableFindRoute(); });
  startInput.addEventListener("keydown", (e) => handleAutocompleteKeydown(e, "start"));
  startInput.addEventListener("blur", () => setTimeout(() => { closeSuggestions("start"); enableFindRoute(); }, 150));

  endInput.addEventListener("input", (e) => { handleAutocompleteInput(e, "end"); enableFindRoute(); });
  endInput.addEventListener("keydown", (e) => handleAutocompleteKeydown(e, "end"));
  endInput.addEventListener("blur", () => setTimeout(() => { closeSuggestions("end"); enableFindRoute(); }, 150));
}

function handleAutocompleteInput(e, type) {
  const value = e.target.value.toLowerCase().trim();
  const listId = type === "start" ? "startSuggestions" : "endSuggestions";
  const suggestionList = document.getElementById(listId);

  if (value.length === 0) {
    closeSuggestions(type);
    if (type === "start") {
      selectedSource = null;
    } else {
      selectedDestination = null;
    }
    enableFindRoute();
    return;
  }

  // Case-insensitive partial matching
  const filtered = campusLocations.filter(loc =>
    loc.name.toLowerCase().includes(value)
  );

  if (filtered.length === 0) {
    closeSuggestions(type);
    return;
  }

  renderSuggestions(filtered, type);
  highlightedSuggestionIndex = -1;
}

function handleAutocompleteKeydown(e, type) {
  const listId = type === "start" ? "startSuggestions" : "endSuggestions";
  const suggestionList = document.getElementById(listId);
  const items = suggestionList.querySelectorAll("li");

  if (items.length === 0) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    highlightedSuggestionIndex = Math.min(highlightedSuggestionIndex + 1, items.length - 1);
    updateHighlightedSuggestion(items);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    highlightedSuggestionIndex = Math.max(highlightedSuggestionIndex - 1, -1);
    updateHighlightedSuggestion(items);
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (highlightedSuggestionIndex >= 0 && items[highlightedSuggestionIndex]) {
      items[highlightedSuggestionIndex].click();
    }
  } else if (e.key === "Escape") {
    closeSuggestions(type);
  }
}

function updateHighlightedSuggestion(items) {
  items.forEach((item, idx) => {
    if (idx === highlightedSuggestionIndex) {
      item.classList.add("highlighted");
      item.scrollIntoView({ block: "nearest" });
    } else {
      item.classList.remove("highlighted");
    }
  });
}

function renderSuggestions(suggestions, type) {
  const listId = type === "start" ? "startSuggestions" : "endSuggestions";
  const suggestionList = document.getElementById(listId);

  suggestionList.innerHTML = suggestions
    .map(loc => `<li data-id="${loc.id}" data-name="${loc.name}">${loc.name}</li>`)
    .join("");

  suggestionList.classList.add("active");

  suggestionList.querySelectorAll("li").forEach(item => {
    item.addEventListener("click", () => {
      const locationId = parseInt(item.dataset.id);
      const locationName = item.dataset.name;
      selectSuggestion(type, locationId, locationName);
    });
  });
}

function selectSuggestion(type, locationId, locationName) {
  const location = campusLocations.find(l => l.id === locationId);
  const inputId = type === "start" ? "startLocation" : "endLocation";
  
  document.getElementById(inputId).value = locationName;

  if (type === "start") {
    selectedSource = location;
  } else {
    selectedDestination = location;
  }

  closeSuggestions(type);
  enableFindRoute();
}

function closeSuggestions(type) {
  const listId = type === "start" ? "startSuggestions" : "endSuggestions";
  const suggestionList = document.getElementById(listId);
  suggestionList.classList.remove("active");
  highlightedSuggestionIndex = -1;
}

// ===== FIND ROUTE BUTTON MANAGEMENT =====
function enableFindRoute() {
  const btn = document.getElementById("findRouteBtn");
  const startInput = document.getElementById("startLocation");
  const endInput = document.getElementById("endLocation");
  const startVal = startInput.value.trim();
  const endVal = endInput.value.trim();

  // Resolve exact typed names to locations if not already selected
  if (!selectedSource && startVal) {
    const match = campusLocations.find(l => l.name.toLowerCase() === startVal.toLowerCase());
    if (match) {
      selectedSource = match;
      startInput.value = match.name;
    }
  }
  if (!selectedDestination && endVal) {
    const match = campusLocations.find(l => l.name.toLowerCase() === endVal.toLowerCase());
    if (match) {
      selectedDestination = match;
      endInput.value = match.name;
    }
  }

  // Clear selection when inputs are cleared
  if (!startVal) selectedSource = null;
  if (!endVal) selectedDestination = null;

  btn.disabled = !(selectedSource && selectedDestination);
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
  document.getElementById("darkModeToggle").addEventListener("click", toggleDarkMode);
  document.getElementById("findRouteBtn").addEventListener("click", handleFindRoute);
  document.getElementById("closePanel").addEventListener("click", closeLocationPanel);

  document.addEventListener("click", (e) => {
    const panel = document.getElementById("locationPanel");
    if (!panel.contains(e.target) && !e.target.matches(".marker") && !e.target.matches(".nearby-card")) {
      if (!panel.classList.contains("hidden")) {
        closeLocationPanel();
      }
    }
  });
}

// ===== FIND ROUTE HANDLER =====
function handleFindRoute() {
  const startInput = document.getElementById("startLocation");
  const endInput = document.getElementById("endLocation");
  const startVal = startInput.value.trim();
  const endVal = endInput.value.trim();

  // attempt to resolve typed values if selections missing
  if (!selectedSource && startVal) {
    const match = campusLocations.find(l => l.name.toLowerCase() === startVal.toLowerCase());
    if (match) {
      selectedSource = match;
      startInput.value = match.name;
    }
  }
  if (!selectedDestination && endVal) {
    const match = campusLocations.find(l => l.name.toLowerCase() === endVal.toLowerCase());
    if (match) {
      selectedDestination = match;
      endInput.value = match.name;
    }
  }

  if (!selectedSource || !selectedDestination) {
    alert("Please select or type exact names for both source and destination (choose from suggestions).");
    return;
  }

  if (selectedSource.id === selectedDestination.id) {
    alert("Source and destination cannot be the same location");
    return;
  }

  isAnimating = true;
  document.getElementById("findRouteBtn").disabled = true;

  // Clear previous route
  clearPreviousRoute();

  // Draw route
  drawRoute(selectedSource, selectedDestination);

  // Show destination in panel
  showLocationDetails(selectedDestination);

  // Re-enable button after animation
  setTimeout(() => {
    isAnimating = false;
    enableFindRoute();
  }, 2500);
}

// ===== ROUTE DRAWING =====
function clearPreviousRoute() {
  // Remove existing SVG
  const existingSvg = document.getElementById("routeSvg");
  if (existingSvg) {
    existingSvg.remove();
  }

  // Remove animated dot
  const existingDot = document.getElementById("animatedDot");
  if (existingDot) {
    existingDot.remove();
  }
}

function drawRoute(source, destination) {
  const container = document.getElementById("mapContainer");
  
  // Create SVG element
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("id", "routeSvg");
  svg.setAttribute("class", "route-svg");
  svg.setAttribute("width", container.clientWidth);
  svg.setAttribute("height", container.clientHeight);
  
  // Calculate positions
  const x1 = (source.x / 100) * container.clientWidth;
  const y1 = (source.y / 100) * container.clientHeight;
  const x2 = (destination.x / 100) * container.clientWidth;
  const y2 = (destination.y / 100) * container.clientHeight;

  // Create line element
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", x1);
  line.setAttribute("y1", y1);
  line.setAttribute("x2", x2);
  line.setAttribute("y2", y2);
  line.setAttribute("stroke", "#3b82f6");
  line.setAttribute("stroke-width", "4");
  line.setAttribute("stroke-linecap", "round");
  line.setAttribute("class", "route-line");

  // Calculate line length for animation
  const lineLength = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
  line.setAttribute("stroke-dasharray", lineLength);
  line.setAttribute("stroke-dashoffset", lineLength);

  svg.appendChild(line);
  container.appendChild(svg);

  // Animate line
  animateLineDrawing(line, lineLength, x1, y1, x2, y2);
}

function animateLineDrawing(line, length, x1, y1, x2, y2) {
  let animationFrameId;
  const duration = 1500; // 1.5 seconds
  const startTime = Date.now();

  function animateLine() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease-in-out easing
    const easeProgress = progress < 0.5
      ? 2 * progress * progress
      : -1 + (4 - 2 * progress) * progress;

    line.setAttribute("stroke-dashoffset", length * (1 - easeProgress));

    if (progress < 1) {
      animationFrameId = requestAnimationFrame(animateLine);
    } else {
      // Line animation complete, start dot animation
      animateDot(x1, y1, x2, y2);
    }
  }

  animateLine();
}

// ===== ANIMATED DOT =====
function animateDot(x1, y1, x2, y2) {
  const container = document.getElementById("mapContainer");

  // Create dot element
  const dot = document.createElement("div");
  dot.setAttribute("id", "animatedDot");
  dot.setAttribute("class", "animated-dot");
  container.appendChild(dot);

  const duration = 2000; // 2 seconds
  const startTime = Date.now();

  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease-in-out easing
    const easeProgress = progress < 0.5
      ? 2 * progress * progress
      : -1 + (4 - 2 * progress) * progress;

    const currentX = x1 + (x2 - x1) * easeProgress;
    const currentY = y1 + (y2 - y1) * easeProgress;

    dot.style.left = currentX + "px";
    dot.style.top = currentY + "px";
    dot.style.display = "block";

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // Animation complete
      dot.style.opacity = "0";
    }
  }

  animate();
}

// ===== CATEGORY FILTERS =====
function renderCategoryFilters() {
  const container = document.getElementById("categoryFilters");
  const categories = [...new Set(campusLocations.map(l => l.category))];

  categories.forEach(category => {
    const btn = document.createElement("button");
    btn.className = "filter-btn";
    btn.textContent = category;
    btn.style.backgroundColor = categoryColors[category];

    btn.addEventListener("click", () => {
      if (currentFilter === category) {
        currentFilter = null;
        btn.classList.remove("active");
        renderMarkers();
      } else {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        currentFilter = category;
        btn.classList.add("active");
        renderMarkers(category);
      }
    });

    container.appendChild(btn);
  });
}

// ===== MAP MARKERS =====
function renderMarkers(filterCategory = null) {
  const container = document.getElementById("mapContainer");
  const existingMarkers = container.querySelectorAll(".marker");
  existingMarkers.forEach(m => m.remove());

  const locationsToShow = filterCategory
    ? campusLocations.filter(l => l.category === filterCategory)
    : campusLocations;

  locationsToShow.forEach(location => {
    const marker = document.createElement("div");
    marker.className = "marker";
    marker.style.left = location.x + "%";
    marker.style.top = location.y + "%";
    marker.style.backgroundColor = categoryColors[location.category];
    marker.title = location.name;

    marker.addEventListener("click", () => {
      showLocationDetails(location);
      applyMarkerZoom(marker);
    });

    container.appendChild(marker);
  });
}

function applyMarkerZoom(marker) {
  marker.style.transform = "translate(-50%, -50%) scale(1.5)";
  setTimeout(() => {
    marker.style.transform = "translate(-50%, -50%) scale(1)";
  }, 300);
}

function rerenderMarkers() {
  renderMarkers(currentFilter);
}

// ===== LOCATION PANEL =====
function showLocationDetails(location) {
  selectedLocation = location;

  const panel = document.getElementById("locationPanel");
  panel.classList.remove("hidden");

  // Set image
  const imgElement = document.getElementById("panelImage");
  imgElement.src = location.image;
  imgElement.onerror = () => {
    imgElement.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23e0e0e0' width='400' height='300'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='24' fill='%23999'%3E🚀%3C/text%3E%3C/svg%3E";
  };

  document.getElementById("panelTitle").textContent = location.name;
  document.getElementById("panelDescription").textContent = location.description;
  document.getElementById("panelCategory").textContent = location.category;
  document.getElementById("panelCategory").style.backgroundColor = categoryColors[location.category];
  document.getElementById("panelHours").textContent = location.hours;

  renderNearbyLocations(location);

  // Scroll to panel on mobile
  if (window.innerWidth < 1024) {
    setTimeout(() => panel.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
  }
}

function closeLocationPanel() {
  document.getElementById("locationPanel").classList.add("hidden");
}

function renderNearbyLocations(location) {
  const container = document.getElementById("nearbyList");
  container.innerHTML = "";

  const nearby = location.nearby
    .map(id => campusLocations.find(l => l.id === id))
    .filter(l => l);

  if (nearby.length === 0) {
    container.innerHTML = "<p style='color: var(--text-secondary); font-size: 12px;'>No nearby locations</p>";
    return;
  }

  nearby.forEach(nearbyLoc => {
    const card = document.createElement("div");
    card.className = "nearby-card";

    card.innerHTML = `
      <img src="${nearbyLoc.image}" alt="${nearbyLoc.name}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22%3E%3Crect fill=%22%23e0e0e0%22 width=%22400%22 height=%22300%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2216%22 fill=%22%23999%22%3E🚀%3C/text%3E%3C/svg%3E'" />
      <div class="nearby-card-content">
        <strong>${nearbyLoc.name}</strong>
        <p>${nearbyLoc.category}</p>
      </div>
    `;

    card.addEventListener("click", () => showLocationDetails(nearbyLoc));

    container.appendChild(card);
  });
}

// ===== MOST VISITED SECTION =====
function renderMostVisited() {
  const container = document.getElementById("mostVisitedGrid");

  const sorted = [...campusLocations]
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 4);

  sorted.forEach(location => {
    const card = document.createElement("div");
    card.className = "most-card";

    card.innerHTML = `
      <img src="${location.image}" alt="${location.name}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22%3E%3Crect fill=%22%23e0e0e0%22 width=%22400%22 height=%22300%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2224%22 fill=%22%23999%22%3E🚀%3C/text%3E%3C/svg%3E'" />
      <div class="most-card-content">
        <h3>${location.name}</h3>
        <p>${location.category}</p>
        <div class="visitor-count">👥 ${location.visitors} visitors</div>
      </div>
    `;

    card.addEventListener("click", () => {
      showLocationDetails(location);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    container.appendChild(card);
  });
}

// ===== DARK MODE =====
function toggleDarkMode() {
  const isDarkMode = document.body.classList.toggle("dark-mode");
  localStorage.setItem("darkMode", isDarkMode ? "true" : "false");
  updateTheme();
}

function loadTheme() {
  const isDarkMode = localStorage.getItem("darkMode") === "true";
  if (isDarkMode) {
    document.body.classList.add("dark-mode");
  }
  updateDarkModeButton();
}

function updateDarkModeButton() {
  const btn = document.getElementById("darkModeToggle");
  const isDark = document.body.classList.contains("dark-mode");
  btn.textContent = isDark ? "☀️" : "🌙";
}

function updateTheme() {
  updateDarkModeButton();
  rerenderMarkers();
}
