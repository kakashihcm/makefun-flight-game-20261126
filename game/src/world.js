// Skyline Courier — terrain, sky, rings and the runway.
// The route is one long valley: meadow hills, then open bay, then
// a city skyline, ending at Meadow Field's runway.

SKY.World = function World() {
  this.hills = [];
  this.clouds = [];
  this.buildings = [];
  this.buildHills();
  this.buildClouds();
  this.buildCity();
};

// Smooth pseudo-random hill height from layered sines, seeded per x.
SKY.World.prototype.hillNoise = function hillNoise(x) {
  return (
    Math.sin(x * 0.0016) * 46 +
    Math.sin(x * 0.0042 + 1.7) * 26 +
    Math.sin(x * 0.011 + 4.1) * 12
  );
};

SKY.World.prototype.buildHills = function buildHills() {
  for (var x = -400; x <= SKY.ROUTE_LENGTH + 800; x += 80) {
    this.hills.push({ x: x, lift: this.hillNoise(x) });
  }
};

SKY.World.prototype.buildClouds = function buildClouds() {
  var seeds = [300, 900, 1500, 2300, 3100, 3900, 4700, 5600, 6400, 7300, 8100, 9000, 9800, 10700, 11500, 12400, 13300, 14200, 15000];
  for (var i = 0; i < seeds.length; i++) {
    this.clouds.push({
      x: seeds[i],
      y: 60 + ((i * 37) % 140),
      scale: 0.7 + ((i * 13) % 10) / 14,
      speed: 6 + ((i * 7) % 9),
    });
  }
};

SKY.World.prototype.buildCity = function buildCity() {
  var x = 9800;
  var i = 0;
  while (x < 14000) {
    var w = 90 + ((i * 53) % 70);
    var h = 120 + ((i * 97) % 180);
    this.buildings.push({ x: x, w: w, h: h, lit: i % 2 === 0 });
    x += w + 26;
    i++;
  }
};

// Which stretch of the route is under this x?
SKY.World.prototype.zoneAt = function zoneAt(x) {
  if (x < 4000) return "meadow";
  if (x < 9000) return "bay";
  if (x < 14000) return "city";
  return "field";
};

// Ground height (world y) at world x. Water sits flat in the bay.
SKY.World.prototype.groundHeightAt = function groundHeightAt(x) {
  var zone = this.zoneAt(x);
  if (zone === "bay") return SKY.GROUND_LINE - 8;
  if (zone === "field") return SKY.GROUND_LINE;
  var base = SKY.GROUND_LINE - 40 - this.hillNoise(x);
  if (zone === "city") base = SKY.GROUND_LINE - 26;
  return base;
};

// Height of the tallest obstacle at x (a building roof, or ground).
SKY.World.prototype.obstacleHeightAt = function obstacleHeightAt(x) {
  var ground = this.groundHeightAt(x);
  if (this.zoneAt(x) !== "city") return ground;
  for (var i = 0; i < this.buildings.length; i++) {
    var b = this.buildings[i];
    if (x >= b.x && x <= b.x + b.w) return ground - b.h;
  }
  return ground;
};

SKY.World.prototype.drawSky = function drawSky(ctx, camX, camY, w, h) {
  var grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, SKY.COLORS.skyTop);
  grad.addColorStop(0.55, SKY.COLORS.skyMid);
  grad.addColorStop(1, SKY.COLORS.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Sun, fixed to the top-right of the view.
  ctx.fillStyle = SKY.COLORS.sun;
  ctx.beginPath();
  ctx.arc(w - 150, 90, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 217, 77, 0.25)";
  ctx.beginPath();
  ctx.arc(w - 150, 90, 62, 0, Math.PI * 2);
  ctx.fill();
};

SKY.World.prototype.drawCloud = function drawCloud(ctx, cx, cy, s) {
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.beginPath();
  ctx.arc(cx, cy, 26 * s, 0, Math.PI * 2);
  ctx.arc(cx + 28 * s, cy - 8 * s, 30 * s, 0, Math.PI * 2);
  ctx.arc(cx + 58 * s, cy, 24 * s, 0, Math.PI * 2);
  ctx.arc(cx + 28 * s, cy + 10 * s, 26 * s, 0, Math.PI * 2);
  ctx.fill();
};

SKY.World.prototype.drawClouds = function drawClouds(ctx, camX, w) {
  for (var i = 0; i < this.clouds.length; i++) {
    var c = this.clouds[i];
    var sx = c.x - camX * 0.35;
    if (sx < -160 || sx > w + 160) continue;
    this.drawCloud(ctx, sx, c.y, c.scale);
  }
};

SKY.World.prototype.drawFarHills = function drawFarHills(ctx, camX, w, h) {
  ctx.fillStyle = SKY.COLORS.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (var sx = 0; sx <= w; sx += 16) {
    var wx = sx + camX * 0.6;
    var y = h - 190 - Math.sin(wx * 0.0011) * 60 - Math.sin(wx * 0.0031 + 2) * 24;
    ctx.lineTo(sx, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
};

SKY.World.prototype.drawTerrain = function drawTerrain(ctx, camX, camY, w, h) {
  var startX = Math.max(-400, Math.floor(camX - 100));
  var endX = camX + w + 100;
  ctx.beginPath();
  ctx.moveTo(-100, h + 200);
  var ground = [];
  for (var x = startX; x <= endX; x += 40) {
    var gy = this.groundHeightAt(x) - camY;
    ground.push({ x: x - camX, y: gy });
    ctx.lineTo(x - camX, gy);
  }
  ctx.lineTo(w + 100, h + 200);
  ctx.closePath();

  var zone = this.zoneAt(camX + w / 2);
  var grad = ctx.createLinearGradient(0, h * 0.45, 0, h);
  if (zone === "bay") {
    grad.addColorStop(0, SKY.COLORS.sea);
    grad.addColorStop(1, SKY.COLORS.seaDeep);
  } else if (zone === "city") {
    grad.addColorStop(0, "#7d8b7a");
    grad.addColorStop(1, "#4c5a4a");
  } else {
    grad.addColorStop(0, SKY.COLORS.meadow);
    grad.addColorStop(1, "#3f7d33");
  }
  ctx.fillStyle = grad;
  ctx.fill();

  // Sandy beach edge where meadow meets the bay.
  if (camX < 4200 && camX + w > 3800) {
    ctx.fillStyle = SKY.COLORS.sand;
    ctx.fillRect(3900 - camX, this.groundHeightAt(3950) - camY - 6, 260, 14);
  }

  // City buildings stand on the ground line.
  if (zone === "city" || (camX < 14200 && camX + w > 9800)) {
    for (var i = 0; i < this.buildings.length; i++) {
      var b = this.buildings[i];
      var bx = b.x - camX;
      if (bx < -200 || bx > w + 200) continue;
      var by = this.groundHeightAt(b.x) - camY;
      ctx.fillStyle = b.lit ? SKY.COLORS.city : SKY.COLORS.cityDark;
      ctx.fillRect(bx, by - b.h, b.w, b.h);
      ctx.fillStyle = "rgba(255, 209, 102, 0.85)";
      for (var wy = by - b.h + 14; wy < by - 12; wy += 26) {
        for (var wx = bx + 10; wx < bx + b.w - 10; wx += 24) {
          if ((wx + wy) % 3 === 0) ctx.fillRect(wx, wy, 8, 10);
        }
      }
    }
  }

  // Gentle wave lines on the water.
  if (zone === "bay") {
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2;
    for (var k = 0; k < 5; k++) {
      var wy2 = this.groundHeightAt(5000) - camY + 14 + k * 12;
      ctx.beginPath();
      for (var sx2 = 0; sx2 <= w; sx2 += 24) {
        var yy = wy2 + Math.sin((sx2 + camX) * 0.02 + k) * 3;
        if (sx2 === 0) ctx.moveTo(sx2, yy);
        else ctx.lineTo(sx2, yy);
      }
      ctx.stroke();
    }
  }
};

SKY.World.prototype.drawRunway = function drawRunway(ctx, camX, camY, w) {
  var r = SKY.RUNWAY;
  var rx = r.x - camX;
  if (rx < -r.width - 100 || rx > w + 100) return;
  var ry = r.y - camY;
  ctx.fillStyle = SKY.COLORS.runway;
  ctx.fillRect(rx, ry - 10, r.width, 16);
  ctx.fillStyle = SKY.COLORS.runwayMark;
  for (var i = 0; i < 8; i++) {
    ctx.fillRect(rx + 30 + i * 105, ry - 4, 55, 5);
  }
  // Runway threshold lights.
  ctx.fillStyle = "#37e08b";
  ctx.fillRect(rx - 6, ry - 16, 8, 8);
  ctx.fillRect(rx + r.width - 2, ry - 16, 8, 8);
  // Windsocks beside the strip.
  ctx.strokeStyle = "#222";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rx + 40, ry - 10);
  ctx.lineTo(rx + 40, ry - 52);
  ctx.stroke();
  ctx.fillStyle = "#e4572e";
  ctx.beginPath();
  ctx.moveTo(rx + 40, ry - 52);
  ctx.lineTo(rx + 78, ry - 44);
  ctx.lineTo(rx + 40, ry - 36);
  ctx.closePath();
  ctx.fill();
};

SKY.World.prototype.drawRing = function drawRing(ctx, ring, camX, camY, passed) {
  var cx = ring.x - camX;
  var cy = this.groundHeightAt(ring.x) - ring.height - camY;
  var r = 52;
  ctx.save();
  ctx.lineWidth = 9;
  ctx.strokeStyle = passed ? "rgba(120, 200, 120, 0.55)" : "#ffcf3d";
  ctx.shadowColor = passed ? "#78c878" : "#ffcf3d";
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = passed ? "rgba(120,200,120,0.8)" : "#7a5b00";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(ring.place, cx, cy - r - 12);
};

SKY.World.prototype.drawFuelRing = function drawFuelRing(ctx, fuel, camX, camY, taken) {
  if (taken) return;
  var cx = fuel.x - camX;
  var cy = this.groundHeightAt(fuel.x) - fuel.height - camY;
  ctx.save();
  ctx.lineWidth = 7;
  ctx.strokeStyle = "#37e08b";
  ctx.shadowColor = "#37e08b";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#0b6b3a";
  ctx.font = "bold 22px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("F", cx, cy + 8);
};
