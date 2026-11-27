// Skyline Courier — the mail plane: arcade flight physics and
// the canvas drawing of the aircraft itself.

SKY.Plane = function Plane(world) {
  this.world = world;
  this.reset();
};

SKY.Plane.prototype.reset = function reset() {
  this.x = SKY.PLANE.startX;
  this.y = SKY.PLANE.startY;
  this.speed = 150;
  this.throttle = SKY.PLANE.cruiseThrottle;
  this.pitch = 0; // radians, negative = nose up
  this.fuel = SKY.PLANE.fuelMax;
  this.propAngle = 0;
  this.boostTimer = 0;
  this.alive = true;
};

SKY.Plane.prototype.step = function step(dt, input) {
  if (!this.alive) return;
  // Throttle: Right/D speeds up, Left/A slows down.
  if (input.right) this.throttle = Math.min(100, this.throttle + 34 * dt);
  if (input.left) this.throttle = Math.max(0, this.throttle - 40 * dt);
  if (this.boostTimer > 0) this.boostTimer -= dt;

  var targetSpeed =
    SKY.PLANE.minSpeed +
    (SKY.PLANE.maxSpeed - SKY.PLANE.minSpeed) * (this.throttle / 100);
  if (this.boostTimer > 0) targetSpeed = Math.min(360, targetSpeed + 55);
  this.speed += (targetSpeed - this.speed) * Math.min(1, 1.6 * dt);

  // Pitch: Up/W climbs, Down/S descends. The mouse steers too:
  // the plane gently follows the pointer's height on screen.
  var pitchTarget = 0;
  if (input.up) pitchTarget = -0.42;
  else if (input.down) pitchTarget = 0.42;
  else if (input.mouseActive) {
    var want = (input.mouseY - 300) / 300;
    pitchTarget = Math.max(-0.42, Math.min(0.42, want * 0.5));
  }
  this.pitch += (pitchTarget - this.pitch) * Math.min(1, 5 * dt);

  var lift = Math.sin(-this.pitch) * this.speed;
  var sink = this.speed < 110 ? SKY.PLANE.sinkRate * (1 - this.speed / 110) : 0;
  this.x += Math.cos(this.pitch) * this.speed * dt;
  this.y += (-lift + sink) * dt;
  if (this.y < 60) this.y = 60;
  if (this.y > 1500) this.y = 1500;

  this.fuel = Math.max(
    0,
    this.fuel - SKY.PLANE.fuelBurn * (this.throttle / 100) * dt * 2.4
  );
  this.propAngle += dt * (4 + this.speed * 0.09);
};

SKY.Plane.prototype.boost = function boost() {
  this.boostTimer = 1.2;
};

SKY.Plane.prototype.altitudeFeet = function altitudeFeet() {
  var ground = this.world.groundHeightAt(this.x);
  return Math.max(0, Math.round((ground - this.y) / 3));
};

SKY.Plane.prototype.speedKnots = function speedKnots() {
  return Math.round(this.speed * 1.9);
};

SKY.Plane.prototype.headingDegrees = function headingDegrees() {
  var deg = 90 + (this.pitch * 180) / Math.PI;
  return Math.round(((deg % 360) + 360) % 360);
};

SKY.Plane.prototype.draw = function draw(ctx, sx, sy) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(this.pitch);
  ctx.scale(1, 1);

  // Shadow of the plane on the ground far below, for depth.
  ctx.restore();
  var ground = this.world.groundHeightAt(this.x);
  var heightAbove = Math.max(0, ground - this.y);
  if (heightAbove < 700) {
    var alpha = 0.22 * (1 - heightAbove / 700);
    ctx.fillStyle = "rgba(0,0,0," + alpha.toFixed(3) + ")";
    ctx.beginPath();
    ctx.ellipse(sx + 10, ground - 0 + 4, 46, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(this.pitch);

  // Tail fin and rear fuselage.
  ctx.fillStyle = SKY.COLORS.planeTrim;
  ctx.beginPath();
  ctx.moveTo(-52, -4);
  ctx.lineTo(-66, -30);
  ctx.lineTo(-52, -30);
  ctx.lineTo(-40, -6);
  ctx.closePath();
  ctx.fill();

  // Main fuselage.
  ctx.fillStyle = SKY.COLORS.planeBody;
  ctx.beginPath();
  ctx.moveTo(-58, -8);
  ctx.quadraticCurveTo(-30, -20, 18, -14);
  ctx.quadraticCurveTo(58, -10, 66, 0);
  ctx.quadraticCurveTo(58, 10, 18, 12);
  ctx.quadraticCurveTo(-30, 16, -58, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a7a52";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Teal cheatline along the fuselage.
  ctx.fillStyle = SKY.COLORS.planeTrim;
  ctx.fillRect(-56, -2, 116, 5);

  // Cockpit canopy, lit from inside.
  ctx.fillStyle = "#bfeaff";
  ctx.beginPath();
  ctx.moveTo(18, -13);
  ctx.quadraticCurveTo(34, -24, 48, -11);
  ctx.quadraticCurveTo(34, -8, 18, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 220, 0.9)";
  ctx.beginPath();
  ctx.arc(34, -15, 3, 0, Math.PI * 2);
  ctx.fill();

  // Wing (side view: the near wing sweeping down-back).
  ctx.fillStyle = SKY.COLORS.planeAccent;
  ctx.beginPath();
  ctx.moveTo(-6, 2);
  ctx.lineTo(-34, 34);
  ctx.lineTo(-20, 38);
  ctx.lineTo(12, 6);
  ctx.closePath();
  ctx.fill();

  // Landing gear.
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, 12);
  ctx.lineTo(-18, 24);
  ctx.moveTo(34, 10);
  ctx.lineTo(34, 22);
  ctx.stroke();
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(-18, 26, 5, 0, Math.PI * 2);
  ctx.arc(34, 24, 5, 0, Math.PI * 2);
  ctx.fill();

  // Spinning propeller at the nose.
  ctx.save();
  ctx.translate(66, 0);
  ctx.rotate(this.propAngle);
  ctx.strokeStyle = "rgba(40,40,40,0.75)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(0, 26);
  ctx.moveTo(-26, 0);
  ctx.lineTo(26, 0);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#444";
  ctx.beginPath();
  ctx.arc(66, 0, 6, 0, Math.PI * 2);
  ctx.fill();

  // Registration on the tail.
  ctx.fillStyle = "#0e7c7b";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SK-01", -46, -12);

  ctx.restore();
};
