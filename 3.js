// ====== CAMPUS DATA ======
const campusLocations = [
  {
    id: 1,
    name: "Main Library",
    category: "Academic",
    description: "Quiet study spaces, research materials, and digital labs.",
    image: "images/library.jpg",
    x: 40,
    y: 35,
    visitors: 1200
  },
  {
    id: 2,
    name: "Cafeteria",
    category: "Food",
    description: "Affordable and tasty meals for students.",
    image: "images/cafe.jpg",
    x: 60,
    y: 55,
    visitors: 2000
  },
  {
    id: 3,
    name: "Auditorium",
    category: "Event",
    description: "Seminars, hackathons, cultural events and workshops.",
    image: "images/auditorium.jpg",
    x: 30,
    y: 60,
    visitors: 900
  },
  {
    id: 4,
    name: "Sports Complex",
    category: "Recreation",
    description: "Indoor & outdoor sports facilities.",
    image: "images/sports.jpg",
    x: 75,
    y: 30,
    visitors: 1500
  }
];

// ===== CATEGORY COLORS =====
const categoryColors = {
  Academic: "#2563eb",
  Food: "#16a34a",
  Event: "#9333ea",
  Recreation: "#f97316"
};

let selectedLocation = null;

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  renderMarkers();
  renderFilters();
  renderMostVisited();
});

// ===== RENDER MAP MARKERS =====
function renderMarkers(filterCategory = null) {
  const map = document.getElementById("map");

  // Remove old markers
  document.querySelectorAll(".marker").forEach(m => m.remove());

  campusLocations.forEach(location => {
    if (filterCategory && location.category !== filterCategory) return;

    const marker = document.createElement("div");
    marker.className = "marker";
    marker.style.left = location.x + "%";
    marker.style.top = location.y + "%";
    marker.style.backgroundColor = categoryColors[location.category];

    marker.addEventListener("click", () => {
      showLocationDetails(location);
    });

    map.appendChild(marker);
  });
}

// ===== RENDER FILTER BUTTONS =====
function renderFilters() {
  const container = document.getElementById("categoryFilters");
  const categories = [...new Set(campusLocations.map(l => l.category))];

  categories.forEach(category => {
    const btn = document.createElement("button");
    btn.className = "filter-btn";
    btn.innerText = category;
    btn.style.backgroundColor = categoryColors[category];

    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderMarkers(category);
    });

    container.appendChild(btn);
  });
}

// ===== SHOW LOCATION DETAILS =====
function showLocationDetails(location) {
  selectedLocation = location;

  const panel = document.getElementById("locationPanel");
  panel.style.display = "block";

  document.getElementById("panelTitle").innerText = location.name;
  document.getElementById("panelDescription").innerText = location.description;
  document.getElementById("panelImage").src = location.image;
  document.getElementById("panelCategory").innerText = location.category;
  document.getElementById("panelCategory").style.backgroundColor =
    categoryColors[location.category];

  renderNearby(location);
}

// ===== RENDER NEARBY SUGGESTIONS =====
function renderNearby(currentLocation) {
  const container = document.getElementById("nearbyList");
  container.innerHTML = "";

  const nearby = campusLocations
    .filter(l => l.id !== currentLocation.id)
    .slice(0, 3);

  nearby.forEach(location => {
    const card = document.createElement("div");
    card.className = "nearby-card";

    card.innerHTML = `
      <img src="${location.image}" />
      <div>
        <strong>${location.name}</strong>
        <p style="margin:0;font-size:12px;">${location.category}</p>
      </div>
    `;

    card.addEventListener("click", () => {
      showLocationDetails(location);
    });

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
      <img src="${location.image}" />
      <div class="most-card-content">
        <h3>${location.name}</h3>
        <p>${location.category}</p>
      </div>
    `;

    card.addEventListener("click", () => {
      showLocationDetails(location);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    container.appendChild(card);
  });
}

// ===== ROUTE BUTTON (Simple Hackathon Demo Logic) =====
function findRoute() {
  const start = document.getElementById("startLocation").value.toLowerCase();
  const end = document.getElementById("endLocation").value.toLowerCase();

  if (!start && !end) {
    alert("Showing Most Visited Places!");
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    return;
  }

  const destination = campusLocations.find(l =>
    l.name.toLowerCase().includes(end)
  );

  if (!destination) {
    alert("Destination not found!");
    return;
  }

  showLocationDetails(destination);
  alert("Route calculated (Demo version 🚀)");
}
