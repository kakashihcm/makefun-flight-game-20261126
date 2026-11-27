// Skyline Courier — the cockpit HUD: altitude, speed, heading,
// score, fuel, and three lit instruments in the corner.

SKY.Hud = {};

SKY.Hud.drawBar = function drawBar(ctx, x, y, w, h, label, value, max, color) {
  ctx.fillStyle = "rgba(10, 24, 38, 0.72)";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x + 3, y + 3, (w - 6) * Math.max(0, Math.min(1, value / max)), h - 6);
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(label, x + 6, y + h / 2 + 4);
};

SKY.Hud.drawDial = function drawDial(ctx, cx, cy, r, label, valueText, frac, tickLabels) {
  ctx.save();
  ctx.translate(cx, cy);
  // Lit instrument face.
  var face = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
  face.addColorStop(0, "#12303f");
  face.addColorStop(1, "#050f16");
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#9fe8ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#9fe8ff";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  for (var i = 0; i < tickLabels.length; i++) {
    var a = -Math.PI * 0.75 + (i / (tickLabels.length - 1)) * Math.PI * 1.5;
    var tx = Math.cos(a) * (r - 12);
    var ty = Math.sin(a) * (r - 12) + 3;
    ctx.fillText(tickLabels[i], tx, ty);
  }
  // Needle.
  var na = -Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = "#ffd94d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(na) * (r - 8), Math.sin(na) * (r - 8));
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(valueText, 0, r - 8);
  ctx.fillStyle = "#9fe8ff";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText(label, 0, -r + 14);
  ctx.restore();
};

SKY.Hud.drawHorizon = function drawHorizon(ctx, cx, cy, r, pitch, roll) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.rotate(roll);
  var offset = pitch * r * 1.4;
  ctx.fillStyle = "#3d9bd6";
  ctx.fillRect(-r, -r + offset, r * 2, r);
  ctx.fillStyle = "#8a6a3b";
  ctx.fillRect(-r, offset, r * 2, r);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r, offset);
  ctx.lineTo(r, offset);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = "#9fe8ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  // Fixed wings marker.
  ctx.fillStyle = "#ffd94d";
  ctx.fillRect(cx - 16, cy - 2, 10, 4);
  ctx.fillRect(cx + 6, cy - 2, 10, 4);
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#9fe8ff";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ATTITUDE", cx, cy - r - 6);
};

SKY.Hud.draw = function draw(ctx, game, w, h) {
  var plane = game.plane;
  var alt = plane.altitudeFeet();
  var spd = plane.speedKnots();
  var hdg = plane.headingDegrees();

  // Top HUD strip.
  ctx.fillStyle = "rgba(8, 20, 32, 0.78)";
  ctx.fillRect(0, 0, w, 54);
  ctx.fillStyle = "#9fe8ff";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("SKYLINE COURIER", 16, 22);
  ctx.fillStyle = "#ffd94d";
  ctx.font = "12px sans-serif";
  ctx.fillText(game.missionName, 16, 40);

  var col = function (x, label, value, unit) {
    ctx.fillStyle = "#7fa8bf";
    ctx.font = "11px sans-serif";
    ctx.fillText(label, x, 20);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(value + " " + unit, x, 42);
  };
  col(330, "ALTITUDE", alt, "FT");
  col(500, "AIRSPEED", spd, "KT");
  col(670, "HEADING", String(hdg).padStart(3, "0"), "DEG");
  col(840, "SCORE", game.score, "");
  col(990, "RINGS", game.ringsPassed + " / 8", "");

  // Fuel gauge.
  SKY.Hud.drawBar(ctx, 1120, 14, 140, 26, "FUEL", plane.fuel, 100,
    plane.fuel < 25 ? "#e4572e" : "#37e08b");

  // Low-fuel warning.
  if (plane.fuel < 25 && game.state === "playing") {
    ctx.fillStyle = Math.floor(performance.now() / 400) % 2 ? "#ff5a4d" : "#ffb14d";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LOW FUEL — FIND A GREEN RING", w / 2, 84);
  }

  // Next ring pointer.
  var next = game.nextRing();
  if (next && game.state === "playing") {
    var dx = next.x - plane.x;
    ctx.fillStyle = "#ffd94d";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("NEXT: " + next.place + "  —  " + Math.max(0, Math.round(dx)) + " m ahead", w / 2, h - 16);
  }

  // Instruments cluster, bottom-right.
  var iy = h - 78;
  SKY.Hud.drawDial(ctx, w - 260, iy, 52, "ALTITUDE", String(alt), Math.min(1, alt / 3000), ["0", "1k", "2k", "3k"]);
  SKY.Hud.drawDial(ctx, w - 150, iy, 52, "AIRSPEED", String(spd), Math.min(1, spd / 600), ["0", "200", "400", "600"]);
  SKY.Hud.drawHorizon(ctx, w - 52, iy, 40, -plane.pitch, 0);

  // Throttle bar, bottom-left.
  ctx.fillStyle = "rgba(8, 20, 32, 0.72)";
  ctx.fillRect(16, h - 44, 220, 30);
  ctx.fillStyle = "#0e7c7b";
  ctx.fillRect(20, h - 36, 160 * (plane.throttle / 100), 14);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("THR " + Math.round(plane.throttle) + "%", 186, h - 24);
  ctx.fillStyle = "#7fa8bf";
  ctx.font = "11px sans-serif";
  ctx.fillText("Mouse steers • Click = boost • P = pause", 16, h - 52);
};
