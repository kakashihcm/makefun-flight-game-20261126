// Skyline Courier — keyboard and mouse input, kept in one place.

SKY.Input = function Input(canvas) {
  this.up = false;
  this.down = false;
  this.left = false;
  this.right = false;
  this.mouseX = 640;
  this.mouseY = 300;
  this.mouseActive = false;
  this.clicked = false;
  this.pressedKeys = {};
  var self = this;

  window.addEventListener("keydown", function (e) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].indexOf(e.key) >= 0) {
      e.preventDefault();
    }
    self.pressedKeys[e.key.toLowerCase()] = true;
    self.refresh();
  });
  window.addEventListener("keyup", function (e) {
    self.pressedKeys[e.key.toLowerCase()] = false;
    self.refresh();
  });
  canvas.addEventListener("mousemove", function (e) {
    var rect = canvas.getBoundingClientRect();
    self.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    self.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
    self.mouseActive = true;
  });
  canvas.addEventListener("mousedown", function () {
    self.clicked = true;
    self.mouseActive = true;
  });
  canvas.addEventListener("touchstart", function (e) {
    e.preventDefault();
    var rect = canvas.getBoundingClientRect();
    var t = e.touches[0];
    self.mouseX = (t.clientX - rect.left) * (canvas.width / rect.width);
    self.mouseY = (t.clientY - rect.top) * (canvas.height / rect.height);
    self.mouseActive = true;
    self.clicked = true;
  }, { passive: false });
};

SKY.Input.prototype.refresh = function refresh() {
  var k = this.pressedKeys;
  this.up = !!(k["arrowup"] || k["w"]);
  this.down = !!(k["arrowdown"] || k["s"]);
  this.left = !!(k["arrowleft"] || k["a"]);
  this.right = !!(k["arrowright"] || k["d"]);
};

SKY.Input.prototype.consumeClick = function consumeClick() {
  var c = this.clicked;
  this.clicked = false;
  return c;
};

SKY.Input.prototype.wasPressed = function wasPressed(key) {
  var hit = !!this.pressedKeys[key];
  if (hit) this.pressedKeys[key] = false;
  return hit;
};
