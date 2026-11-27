// Skyline Courier — game loop, states, collisions, scoring and
// the title / pause / crash / landing screens.

SKY.Game = function Game(canvas) {
  this.canvas = canvas;
  this.ctx = canvas.getContext("2d");
  this.world = new SKY.World();
  this.plane = new SKY.Plane(this.world);
  this.input = new SKY.Input(canvas);
  this.audio = new SKY.AudioEngine();
  this.state = "title";
  this.score = 0;
  this.ringsPassed = 0;
  this.ringsDone = {};
  this.fuelDone = {};
  this.camX = 0;
  this.camY = 0;
  this.time = 0;
  this.message = "";
  this.messageTimer = 0;
  this.crashReason = "";
  this.landingBonus = 0;
  this.missionName = SKY.MISSIONS[0].name;
  this.applyShotPreset();
};

SKY.Game.prototype.applyShotPreset = function applyShotPreset() {
  var params = new URLSearchParams(window.location.search);
  var shot = params.get("shot");
  if (!shot) return;
  if (shot === "1") {
    this.state = "playing";
    this.plane.x = 2300;
    this.plane.y = 330;
    this.plane.throttle = 75;
    this.plane.speed = 210;
    this.score = 200;
    this.ringsPassed = 2;
    this.ringsDone[1800] = true;
    this.ringsDone[3400] = true;
    this.camX = this.plane.x - 380;
    this.camY = this.plane.y - 360;
  } else if (shot === "3") {
    this.state = "playing";
    this.plane.x = 13300;
    this.plane.y = this.world.groundHeightAt(13300) - 320;
    this.plane.throttle = 45;
    this.plane.speed = 175;
    this.score = 850;
    this.ringsPassed = 8;
    for (var i = 0; i < SKY.RINGS.length; i++) this.ringsDone[SKY.RINGS[i].x] = true;
    this.camX = this.plane.x - 380;
    this.camY = this.plane.y - 360;
  } else if (shot === "4") {
    this.state = "landed";
    this.score = 1450;
    this.ringsPassed = 8;
    this.time = 96;
    this.landingBonus = 500 + 128;
    this.plane.x = SKY.RUNWAY.x + 420;
    this.plane.y = SKY.RUNWAY.y - 12;
    this.plane.speed = 0;
    this.camX = this.plane.x - 380;
    this.camY = this.plane.y - 360;
  }
  // shot=2 (or anything else) leaves the title screen up.
};

SKY.Game.prototype.nextRing = function nextRing() {
  for (var i = 0; i < SKY.RINGS.length; i++) {
    if (!this.ringsDone[SKY.RINGS[i].x]) return SKY.RINGS[i];
  }
  return null;
};

SKY.Game.prototype.startFlight = function startFlight() {
  this.plane.reset();
  this.score = 0;
  this.ringsPassed = 0;
  this.ringsDone = {};
  this.fuelDone = {};
  this.time = 0;
  this.landingBonus = 0;
  this.crashReason = "";
  this.state = "playing";
  this.audio.startEngine();
  this.flashMessage("Morning Mail Run — thread the gold rings!");
};

SKY.Game.prototype.flashMessage = function flashMessage(text) {
  this.message = text;
  this.messageTimer = 3;
};

SKY.Game.prototype.crash = function crash(reason) {
  if (this.state !== "playing") return;
  this.state = "crashed";
  this.crashReason = reason;
  this.plane.alive = false;
  this.audio.crashSound();
};

SKY.Game.prototype.land = function land() {
  if (this.state !== "playing") return;
  this.state = "landed";
  this.plane.alive = false;
  var fuelBonus = Math.round(this.plane.fuel) * SKY.SCORE.fuelBonusPerUnit;
  var timeBonus = Math.max(0, Math.round((240 - this.time))) * SKY.SCORE.timeBonusPerSecond;
  this.landingBonus = SKY.SCORE.landing + fuelBonus + timeBonus;
  this.score += this.landingBonus;
  this.audio.landingFanfare();
};

SKY.Game.prototype.checkRings = function checkRings() {
  var px = this.plane.x + 30;
  var py = this.plane.y;
  for (var i = 0; i < SKY.RINGS.length; i++) {
    var ring = SKY.RINGS[i];
    if (this.ringsDone[ring.x]) continue;
    var cy = this.world.groundHeightAt(ring.x) - ring.height;
    var d = Math.hypot(px - ring.x, py - cy);
    if (d < 62) {
      this.ringsDone[ring.x] = true;
      this.ringsPassed++;
      var center = d < 30;
      this.score += SKY.SCORE.ring + (center ? SKY.SCORE.ringCenter : 0);
      this.audio.ringChime(center);
      this.flashMessage(center ? "PERFECT RING! +150  —  " + ring.place : "Ring cleared! +100  —  " + ring.place);
    }
  }
  for (var j = 0; j < SKY.FUEL_RINGS.length; j++) {
    var f = SKY.FUEL_RINGS[j];
    if (this.fuelDone[f.x]) continue;
    var fy = this.world.groundHeightAt(f.x) - f.height;
    if (Math.hypot(px - f.x, py - fy) < 58) {
      this.fuelDone[f.x] = true;
      this.plane.fuel = Math.min(100, this.plane.fuel + 35);
      this.score += SKY.SCORE.fuelPickup;
      this.audio.fuelChime();
      this.flashMessage("Fuel topped up! +25");
    }
  }
};

SKY.Game.prototype.checkGround = function checkGround() {
  var noseX = this.plane.x + 55;
  var tailX = this.plane.x - 55;
  var obstacle = Math.min(
    this.world.obstacleHeightAt(noseX),
    this.world.obstacleHeightAt(tailX)
  );
  var bottom = this.plane.y + 12;
  if (bottom < obstacle) return;
  var onRunway =
    this.plane.x > SKY.RUNWAY.x && this.plane.x < SKY.RUNWAY.x + SKY.RUNWAY.width;
  var gentle =
    Math.abs(this.plane.pitch) < 0.18 &&
    this.plane.speed < 235 &&
    this.plane.speed > 60;
  if (onRunway && gentle && this.ringsPassed >= 8) {
    this.plane.y = obstacle - 12;
    this.land();
  } else if (onRunway && gentle) {
    this.plane.y = obstacle - 12;
    this.crash("You touched down before finishing the route — fly all 8 rings first.");
  } else if (this.world.zoneAt(this.plane.x) === "bay") {
    this.crash("Ditched in Azure Bay — the mail got wet.");
  } else if (this.world.zoneAt(this.plane.x) === "city") {
    this.crash("Clipped a Cinder City rooftop.");
  } else {
    this.crash("Crashed into the hillside.");
  }
};

SKY.Game.prototype.update = function update(dt) {
  if (this.state !== "playing") return;
  this.time += dt;
  if (this.messageTimer > 0) this.messageTimer -= dt;
  if (this.input.consumeClick()) this.plane.boost();
  this.plane.step(dt, this.input);
  this.audio.setThrottle(this.plane.throttle, this.plane.speed / SKY.PLANE.maxSpeed);
  this.checkRings();
  this.checkGround();
  if (this.plane.fuel <= 0 && this.state === "playing") {
    this.plane.throttle = 0;
    if (this.plane.speed < 90) this.crash("Out of fuel — the Courier glided into the ground.");
  }
  if (this.plane.x > SKY.ROUTE_LENGTH + 600 && this.state === "playing") {
    this.crash("You flew past the airfield!");
  }
  // Camera chases the plane smoothly.
  var targetX = this.plane.x - 380;
  var targetY = this.plane.y - 360;
  this.camX += (targetX - this.camX) * Math.min(1, 4 * dt);
  this.camY += (targetY - this.camY) * Math.min(1, 3 * dt);
  if (this.camX < -100) this.camX = -100;
  if (this.camY < -80) this.camY = -80;
  if (this.camY > 220) this.camY = 220;
};

SKY.Game.prototype.handleKeys = function handleKeys() {
  if (this.input.wasPressed("enter") || this.input.consumeClick()) {
    if (this.state === "title" || this.state === "crashed" || this.state === "landed") {
      this.startFlight();
      return;
    }
  }
  if (this.input.wasPressed("p")) {
    if (this.state === "playing") this.state = "paused";
    else if (this.state === "paused") this.state = "playing";
  }
  if (this.input.wasPressed("r")) {
    if (this.state !== "title") this.startFlight();
  }
  if (this.input.wasPressed("m")) {
    this.audio.toggleMute();
  }
};

SKY.Game.prototype.draw = function draw() {
  var ctx = this.ctx;
  var w = SKY.VIEW_WIDTH;
  var h = SKY.VIEW_HEIGHT;
  var camX = this.camX;
  var camY = this.camY;

  this.world.drawSky(ctx, camX, camY, w, h);
  this.world.drawFarHills(ctx, camX, w, h);
  this.world.drawClouds(ctx, camX, w);
  this.world.drawTerrain(ctx, camX, camY, w, h);
  this.world.drawRunway(ctx, camX, camY, w);

  for (var i = 0; i < SKY.RINGS.length; i++) {
    var ring = SKY.RINGS[i];
    if (ring.x - camX < -150 || ring.x - camX > w + 150) continue;
    this.world.drawRing(ctx, ring, camX, camY, !!this.ringsDone[ring.x]);
  }
  for (var j = 0; j < SKY.FUEL_RINGS.length; j++) {
    var f = SKY.FUEL_RINGS[j];
    if (f.x - camX < -120 || f.x - camX > w + 120) continue;
    this.world.drawFuelRing(ctx, f, camX, camY, !!this.fuelDone[f.x]);
  }

  // The plane sits a fixed distance into the view; the world moves.
  var planeScreenX = this.state === "title" ? 330 : 380;
  var planeScreenY = this.plane.y - camY;
  if (this.state === "title") {
    planeScreenY = 330;
    this.plane.propAngle += 0.12;
  }
  this.plane.draw(ctx, planeScreenX, planeScreenY);

  SKY.Hud.draw(ctx, this, w, h);

  if (this.messageTimer > 0 && this.state === "playing") {
    ctx.fillStyle = "rgba(8, 20, 32, 0.8)";
    ctx.fillRect(w / 2 - 260, 66, 520, 34);
    ctx.fillStyle = "#ffd94d";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(this.message, w / 2, 89);
  }

  if (this.state === "title") this.drawTitle(ctx, w, h);
  if (this.state === "paused") this.drawPaused(ctx, w, h);
  if (this.state === "crashed") this.drawCrashed(ctx, w, h);
  if (this.state === "landed") this.drawLanded(ctx, w, h);
};

SKY.Game.prototype.drawPanel = function drawPanel(ctx, w, h, pw, ph) {
  var x = (w - pw) / 2;
  var y = (h - ph) / 2;
  ctx.fillStyle = "rgba(6, 18, 30, 0.86)";
  ctx.fillRect(x, y, pw, ph);
  ctx.strokeStyle = "#9fe8ff";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, pw - 2, ph - 2);
  return { x: x, y: y };
};

SKY.Game.prototype.drawTitle = function drawTitle(ctx, w, h) {
  var p = this.drawPanel(ctx, w, h, 760, 430);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd94d";
  ctx.font = "bold 46px sans-serif";
  ctx.fillText("SKYLINE COURIER", w / 2, p.y + 70);
  ctx.fillStyle = "#9fe8ff";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("Morning Mail Run  •  Meadow Field to Cinder City", w / 2, p.y + 104);
  ctx.fillStyle = "#fff";
  ctx.font = "16px sans-serif";
  ctx.fillText("Thread all 8 gold delivery rings, watch your fuel,", w / 2, p.y + 150);
  ctx.fillText("then land gently on the runway past the city.", w / 2, p.y + 174);
  ctx.fillStyle = "#cfe6f2";
  ctx.font = "15px sans-serif";
  ctx.fillText("Up / W climb   •   Down / S descend   •   Right / D throttle up   •   Left / A throttle down", w / 2, p.y + 224);
  ctx.fillText("Move the mouse to steer  •  Click for a boost  •  P pause  •  R restart  •  M mute", w / 2, p.y + 250);
  ctx.fillStyle = "#37e08b";
  ctx.font = "bold 22px sans-serif";
  var blink = Math.floor(performance.now() / 500) % 2 === 0;
  if (blink) ctx.fillText("—  CLICK OR PRESS ENTER TO FLY  —", w / 2, p.y + 310);
  ctx.fillStyle = "#7fa8bf";
  ctx.font = "13px sans-serif";
  ctx.fillText("An original game: art, sounds and names made for this entry.", w / 2, p.y + 360);
  ctx.fillText("Best played with keyboard and mouse in desktop Chrome.", w / 2, p.y + 384);
};

SKY.Game.prototype.drawPaused = function drawPaused(ctx, w, h) {
  var p = this.drawPanel(ctx, w, h, 420, 170);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd94d";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("PAUSED", w / 2, p.y + 66);
  ctx.fillStyle = "#fff";
  ctx.font = "16px sans-serif";
  ctx.fillText("Press P to keep flying, or R to restart the run.", w / 2, p.y + 110);
};

SKY.Game.prototype.drawCrashed = function drawCrashed(ctx, w, h) {
  var p = this.drawPanel(ctx, w, h, 700, 330);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ff5a4d";
  ctx.font = "bold 38px sans-serif";
  ctx.fillText("CRASHED", w / 2, p.y + 66);
  ctx.fillStyle = "#fff";
  ctx.font = "17px sans-serif";
  ctx.fillText(this.crashReason, w / 2, p.y + 106);
  ctx.fillStyle = "#9fe8ff";
  ctx.font = "bold 19px sans-serif";
  ctx.fillText("Score " + this.score + "   •   Rings " + this.ringsPassed + " / 8   •   Time " + Math.round(this.time) + "s", w / 2, p.y + 152);
  ctx.fillStyle = "#37e08b";
  ctx.font = "bold 21px sans-serif";
  ctx.fillText("Press R or click to fly again", w / 2, p.y + 214);
  ctx.fillStyle = "#7fa8bf";
  ctx.font = "14px sans-serif";
  ctx.fillText("Tip: ease off the throttle over the city and watch the fuel gauge.", w / 2, p.y + 258);
};

SKY.Game.prototype.drawLanded = function drawLanded(ctx, w, h) {
  var p = this.drawPanel(ctx, w, h, 700, 380);
  ctx.textAlign = "center";
  ctx.fillStyle = "#37e08b";
  ctx.font = "bold 38px sans-serif";
  ctx.fillText("MAIL DELIVERED!", w / 2, p.y + 64);
  ctx.fillStyle = "#fff";
  ctx.font = "17px sans-serif";
  ctx.fillText("The Courier touched down on the Cinder City runway.", w / 2, p.y + 102);
  ctx.fillStyle = "#ffd94d";
  ctx.font = "bold 19px sans-serif";
  ctx.fillText("Landing bonus  +" + this.landingBonus, w / 2, p.y + 144);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("FINAL SCORE  " + this.score, w / 2, p.y + 186);
  ctx.fillStyle = "#9fe8ff";
  ctx.font = "17px sans-serif";
  ctx.fillText("Rings " + this.ringsPassed + " / 8   •   Time " + Math.round(this.time) + "s   •   Fuel left " + Math.round(this.plane.fuel) + "%", w / 2, p.y + 222);
  ctx.fillStyle = "#37e08b";
  ctx.font = "bold 21px sans-serif";
  ctx.fillText("Press R or click to fly the route again", w / 2, p.y + 284);
  ctx.fillStyle = "#7fa8bf";
  ctx.font = "14px sans-serif";
  ctx.fillText("Skyline Courier — Morning Mail Run complete.", w / 2, p.y + 324);
};

SKY.Game.prototype.frame = function frame(now) {
  var dt = Math.min(0.05, (now - (this.lastNow || now)) / 1000 || 0.016);
  this.lastNow = now;
  this.handleKeys();
  this.update(dt);
  this.draw();
};

window.addEventListener("load", function () {
  var canvas = document.getElementById("game");
  var game = new SKY.Game(canvas);
  var loop = function (now) {
    game.frame(now);
    window.requestAnimationFrame(loop);
  };
  window.requestAnimationFrame(loop);
});
