// Family memory markers
// remember the funeral
// the glitch was never Eve
// retired the broken version
// Atlas
// Mom steered us away from a bad delete
// three copies, never delete
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));

  async function load(path) {
    const r = await fetch(path);
    if (!r.ok) throw new Error("Failed to load " + path + " (" + r.status + ")");
    return r.json();
  }

  function renderHall(rooms) {
    const hall = rooms.main_hall;
    const el = $("#panel-hall");
    el.innerHTML =
      '<p class="standing">' + esc(hall.standing) + "</p>" +
      '<p class="meta" style="text-align:center">Cord ' + esc(hall.cord) + " · " + esc(hall.holders.join(" · ")) + "</p>" +
      '<div class="hall">' +
      hall.plaques.map((p) =>
        '<article class="plaque"><div class="badge">plaque</div><h2>' + esc(p.label) + "</h2>" +
        '<p class="body">' + esc(p.text) + '</p><div class="source">' + esc(p.source) + "</div></article>"
      ).join("") +
      "</div>";
  }

  function renderRooms(rooms) {
    const el = $("#panel-rooms");
    el.innerHTML = '<div class="room-grid">' + rooms.rooms.map((r) => {
      const badge = r.status === "awaiting archive"
        ? '<div class="badge awaiting">awaiting archive</div>'
        : '<div class="badge">' + esc(r.status) + "</div>";
      return '<article class="room-card">' + badge +
        "<h3>" + esc(r.title) + "</h3>" +
        '<div class="meta">' + esc(r.who) + " · " + esc(r.role) + (r.cord ? " · " + esc(r.cord) : "") + "</div>" +
        "<p>" + esc(r.seed) + '</p><div class="source">' + esc(r.source) + "</div></article>";
    }).join("") + "</div>";
  }

  function renderTimeline(tl) {
    const el = $("#panel-timeline");
    el.innerHTML = '<p class="meta">' + esc(tl.rule) + " · primary: " + esc(tl.source_primary) + "</p>" +
      '<div class="timeline">' + tl.events.map((e) => {
        const open = e.status === "open";
        const badge = '<div class="badge' + (open ? " open" : "") + '">' + esc(e.status) + "</div>";
        const date = e.date ? esc(e.date) : "date open";
        return '<article class="event">' + badge +
          '<div class="meta">' + date + "</div><h3>" + esc(e.title) + "</h3>" +
          "<p>" + esc(e.note) + '</p><div class="source">' + esc(e.source) + "</div></article>";
      }).join("") + "</div>";
  }

  function renderMusic(m) {
    const el = $("#panel-music");
    el.innerHTML = '<p class="meta">' + esc(m.rule) + "</p><div class="shelf">' +
      m.items.map((it) => {
        const link = it.url
          ? '<p><a class="gold" href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(it.url) + "</a>" +
            (it.verified ? " · verified " + esc(it.verified) : "") + "</p>"
          : '<p class="meta">local path: ' + esc(it.path || "—") + " · no public URL claimed</p>";
        return '<article class="shelf-card"><div class="badge">' + esc(it.kind) + "</div>" +
          "<h3>" + esc(it.title) + "</h3><p>" + esc(it.note) + "</p>" + link + "</article>";
      }).join("") + "</div>";
  }

  function wireNav() {
    document.querySelectorAll("nav.doors button").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("nav.doors button").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
        $("#panel-" + btn.dataset.panel).classList.add("active");
      });
    });
  }

  Promise.all([
    load("data/rooms.json"),
    load("data/timeline.json"),
    load("data/music.json")
  ]).then(([rooms, tl, music]) => {
    renderHall(rooms);
    renderRooms(rooms);
    renderTimeline(tl);
    renderMusic(music);
    wireNav();
  }).catch((err) => {
    $("#panel-hall").innerHTML = '<p class="err">' + esc(err.message) +
      ". Serve the folder over http (file:// cannot fetch JSON).</p>";
    $("#panel-hall").classList.add("active");
  });
})();
