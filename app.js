/* Den-X Dance Academy - class vs wedding call sheets, local-only */
(function () {
  "use strict";

  var form = document.getElementById("stage-form");
  if (!form) return;

  var interestError = document.getElementById("interest-error");
  var experience = document.getElementById("experience");
  var classNote = document.getElementById("class-note");
  var weddingDate = document.getElementById("wedding-date");
  var weddingDateError = document.getElementById("wedding-date-error");
  var dancers = document.getElementById("dancers");
  var dancersError = document.getElementById("dancers-error");
  var song = document.getElementById("song");
  var rehearsal = document.getElementById("rehearsal");
  var summaryNote = document.querySelector("[data-summary-note]");
  var summaryCard = document.querySelector(".summary");
  var resetButton = document.querySelector("[data-reset]");
  var submitButton = form.querySelector('button[type="submit"]');
  var fallbackNote = document.querySelector("[data-js-fallback]");

  var summary = {
    interest: document.querySelector('[data-summary="interest"]'),
    experience: document.querySelector('[data-summary="experience"]'),
    classNote: document.querySelector('[data-summary="classNote"]'),
    weddingDate: document.querySelector('[data-summary="weddingDate"]'),
    dancers: document.querySelector('[data-summary="dancers"]'),
    song: document.querySelector('[data-summary="song"]'),
    rehearsal: document.querySelector('[data-summary="rehearsal"]')
  };

  var today = startOfDay(new Date());
  var maxDate = new Date(today.getFullYear() + 2, today.getMonth(), today.getDate());
  weddingDate.min = toISODate(today);
  weddingDate.max = toISODate(maxDate);

  document.querySelectorAll(".error").forEach(function (node) {
    node.setAttribute("role", "alert");
  });

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function toISODate(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function parseISODate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    var parts = value.split("-").map(Number);
    var date = new Date(parts[0], parts[1] - 1, parts[2]);
    if (date.getFullYear() !== parts[0] || date.getMonth() !== parts[1] - 1 || date.getDate() !== parts[2]) return null;
    return startOfDay(date);
  }

  function formatDate(date) {
    var weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return weekdays[date.getDay()] + ", " + date.getDate() + " " + months[date.getMonth()] + " " + date.getFullYear();
  }

  function routeValue() {
    var checked = form.querySelector('input[name="route"]:checked');
    return checked ? checked.value : "Class enquiry";
  }

  function interestValue() {
    var checked = form.querySelector('input[name="interest"]:checked');
    return checked ? checked.value : "";
  }

  function setError(input, node, message) {
    if (message) {
      node.textContent = message;
      node.hidden = false;
      if (input) input.setAttribute("aria-invalid", "true");
    } else {
      node.textContent = "";
      node.hidden = true;
      if (input) input.removeAttribute("aria-invalid");
    }
  }

  function validateInterest(report) {
    var ok = Boolean(interestValue());
    if (report || !ok) {
      interestError.hidden = ok;
      interestError.textContent = ok ? "" : "Choose a dance interest, or pick Not sure.";
    }
    return ok;
  }

  function validateWeddingDate(report) {
    if (!weddingDate.value) {
      if (report) setError(weddingDate, weddingDateError, "Choose the event date.");
      return !report;
    }
    var parsed = parseISODate(weddingDate.value);
    var message = "";
    if (!parsed) message = "Enter a valid event date.";
    else if (parsed < today) message = "Choose today or a later event date.";
    else if (parsed > maxDate) message = "Choose a date within the next two years.";
    if (report || message) setError(weddingDate, weddingDateError, message);
    return !message;
  }

  function validateDancers(report) {
    var raw = dancers.value.trim();
    var number = Number(raw);
    var message = "";
    if (!raw) message = "Add the number of dancers.";
    else if (!Number.isFinite(number) || !Number.isInteger(number)) message = "Use a whole number, for example 8.";
    else if (number < 1) message = "Enter at least 1 dancer.";
    else if (number > 50) message = "This preview supports up to 50 dancers.";
    if (report || message) setError(dancers, dancersError, message);
    return !message;
  }

  function setText(node, value) {
    node.textContent = value;
    node.classList.toggle("is-empty", value === "Not given" || value === "Not chosen");
  }

  function updateSummary() {
    var route = routeValue();
    if (route === "Class enquiry") {
      setText(summary.interest, interestValue() || "Not chosen");
      setText(summary.experience, experience.value);
      setText(summary.classNote, classNote.value.trim() || "Not given");
    } else {
      var parsed = parseISODate(weddingDate.value);
      setText(summary.weddingDate, parsed ? formatDate(parsed) : "Not given");
      setText(summary.dancers, dancers.value.trim() || "Not given");
      setText(summary.song, song.value.trim() || "Not given");
      setText(summary.rehearsal, rehearsal.value.trim() || "Not given");
    }
  }

  function applyRoute(route) {
    form.querySelectorAll("[data-route-panel]").forEach(function (panel) {
      var active = panel.getAttribute("data-route-panel") === route;
      panel.hidden = !active;
      panel.querySelectorAll("input, select, textarea").forEach(function (input) {
        input.disabled = !active;
      });
    });
    document.querySelectorAll("[data-summary-group]").forEach(function (group) {
      group.hidden = group.getAttribute("data-summary-group") !== route;
    });
    setError(null, interestError, "");
    setError(weddingDate, weddingDateError, "");
    setError(dancers, dancersError, "");
    updateSummary();
  }

  form.querySelectorAll('input[name="route"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      applyRoute(radio.value);
      summaryNote.textContent = "Pick a path and fill the visible fields to build a sample.";
      summaryCard.removeAttribute("data-state");
    });
  });

  form.querySelectorAll('input[name="interest"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      setError(null, interestError, "");
      updateSummary();
    });
  });

  [experience, classNote, song, rehearsal].forEach(function (input) {
    input.addEventListener("input", updateSummary);
    input.addEventListener("change", updateSummary);
  });

  weddingDate.addEventListener("input", function () {
    validateWeddingDate(true);
    updateSummary();
  });

  dancers.addEventListener("input", function () {
    validateDancers(false);
    updateSummary();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var route = routeValue();

    if (route === "Class enquiry") {
      if (!validateInterest(true)) {
        var first = form.querySelector('input[name="interest"]');
        if (first) first.focus();
        return;
      }
    } else {
      var dateOK = validateWeddingDate(true);
      var dancersOK = validateDancers(true);
      if (!dateOK) { weddingDate.focus(); return; }
      if (!dancersOK) { dancers.focus(); return; }
    }

    summaryNote.textContent = "Sample call sheet prepared locally. Nothing was sent or booked. The academy confirms class details and choreography scope directly.";
    updateSummary();
    summaryCard.setAttribute("data-state", "complete");
  });

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      form.reset();
      setError(null, interestError, "");
      setError(weddingDate, weddingDateError, "");
      setError(dancers, dancersError, "");
      applyRoute("Class enquiry");
      summaryNote.textContent = "Pick a path and fill the visible fields to build a sample.";
      summaryCard.removeAttribute("data-state");
      document.getElementById("route-class").focus();
    });
  }

  applyRoute("Class enquiry");

  submitButton.disabled = false;
  if (fallbackNote) fallbackNote.hidden = true;
})();
