const form = document.getElementById("logForm");
const historyDiv = document.getElementById("history");
const insightBox = document.getElementById("insightBox");

let logs = JSON.parse(localStorage.getItem("gutLogs")) || [];

form.addEventListener("submit", function(e) {
  e.preventDefault();

  const entry = {
    date: document.getElementById("date").value,
    type: parseInt(document.getElementById("type").value),
    food: document.getElementById("food").value.toLowerCase(),
    water: parseInt(document.getElementById("water").value) || 0,
    stress: document.getElementById("stress").value,
    notes: document.getElementById("notes").value
  };

  logs.push(entry);
  localStorage.setItem("gutLogs", JSON.stringify(logs));

  form.reset();
  displayLogs();
  generateInsights();
});

function displayLogs() {
  historyDiv.innerHTML = "";

  logs.slice().reverse().forEach(log => {
    historyDiv.innerHTML += `
      <div class="log">
        <strong>${log.date}</strong><br>
        Type: ${log.type} | Food: ${log.food} <br>
        Water: ${log.water} | Stress: ${log.stress} <br>
        Notes: ${log.notes}
      </div>
    `;
  });
}

function generateInsights() {
  let spicyLoose = 0;
  let lowWaterHard = 0;

  logs.forEach(log => {
    if (log.food.includes("spicy") && log.type >= 6) {
      spicyLoose++;
    }
    if (log.water < 3 && log.type <= 2) {
      lowWaterHard++;
    }
  });

  let message = "";

  if (spicyLoose >= 2) {
    message += "⚠️ Spicy food may be causing loose stools.<br>";
  }

  if (lowWaterHard >= 2) {
    message += "💧 Low water intake may be causing constipation.<br>";
  }

  if (!message) {
    message = "No strong patterns yet. Keep logging!";
  }

  insightBox.innerHTML = message;
}

// Initial load
displayLogs();
generateInsights();

function clearData() {
  if (confirm("Are you sure you want to delete all data?")) {
    localStorage.removeItem("gutLogs");
    logs = [];
    displayLogs();
    generateInsights();
  }
}

// EXPORT (Download backup)
function exportData() {
  const dataStr = JSON.stringify(logs);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "gutLogs_backup.json";
  a.click();

  URL.revokeObjectURL(url);
}

// IMPORT (Restore backup)
function importData(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const importedLogs = JSON.parse(e.target.result);

      if (Array.isArray(importedLogs)) {
        logs = importedLogs;
        localStorage.setItem("gutLogs", JSON.stringify(logs));
        displayLogs();
        generateInsights();
        alert("Data restored successfully!");
      } else {
        alert("Invalid file format");
      }
    } catch {
      alert("Error reading file");
    }
  };

  reader.readAsText(file);
}

const typeSelect = document.getElementById("type");
const typeDescription = document.getElementById("typeDescription");

const descriptions = {
  1: "Hard lumps — usually means constipation",
  2: "Lumpy stool — still constipated",
  3: "Slightly hard but normal-ish",
  4: "Ideal, healthy stool 👍",
  5: "Soft — may need more fiber",
  6: "Mushy — mild diarrhea",
  7: "Liquid — severe diarrhea"
};

typeSelect.addEventListener("change", () => {
  const value = typeSelect.value;
  typeDescription.innerText = descriptions[value];
});