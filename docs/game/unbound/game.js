(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;
  const palette = ['#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8', '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa'];
  const buttons = new Set();
  const justPressed = new Set();
  const keyMap = { ArrowUp: 2, ArrowDown: 3, KeyZ: 4, KeyX: 5 };
  let sprites;
  let lastFrame = 0;
  let accumulator = 0;

  const pixel = (x, y, color) => {
    ctx.fillStyle = palette[color & 15];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  const cls = (color = 0) => {
    ctx.fillStyle = palette[color & 15];
    ctx.fillRect(0, 0, 128, 128);
  };
  const pset = pixel;
  const rectfill = (x0, y0, x1, y1, color) => {
    ctx.fillStyle = palette[color & 15];
    ctx.fillRect(Math.round(x0), Math.round(y0), Math.round(x1 - x0 + 1), Math.round(y1 - y0 + 1));
  };
  const rect = (x0, y0, x1, y1, color) => {
    line(x0, y0, x1, y0, color);
    line(x1, y0, x1, y1, color);
    line(x1, y1, x0, y1, color);
    line(x0, y1, x0, y0, color);
  };
  const line = (x0, y0, x1, y1, color) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      pixel(x0, y0, color);
      if (x0 === x1 && y0 === y1) break;
      const step = 2 * err;
      if (step >= dy) { err += dy; x0 += sx; }
      if (step <= dx) { err += dx; y0 += sy; }
    }
  };
  const circ = (cx, cy, radius, color) => {
    for (let degrees = 0; degrees < 360; degrees += Math.max(1, 45 / Math.max(1, radius))) {
      const radians = degrees * Math.PI / 180;
      pixel(cx + Math.cos(radians) * radius, cy + Math.sin(radians) * radius, color);
    }
  };
  const circfill = (cx, cy, radius, color) => {
    for (let y = -Math.ceil(radius); y <= Math.ceil(radius); y++) {
      for (let x = -Math.ceil(radius); x <= Math.ceil(radius); x++) {
        if (x * x + y * y <= radius * radius) pixel(cx + x, cy + y, color);
      }
    }
  };
  const oval = (x0, y0, x1, y1, color) => {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
    for (let degrees = 0; degrees < 360; degrees += 1) {
      const radians = degrees * Math.PI / 180;
      pixel(cx + Math.cos(radians) * rx, cy + Math.sin(radians) * ry, color);
    }
  };
  const sspr = (sx, sy, sw, sh, dx, dy, dw, dh) => {
    if (!sprites) return;
    ctx.drawImage(sprites, sx, sy, sw, sh, Math.round(dx), Math.round(dy), Math.max(1, Math.round(dw)), Math.max(1, Math.round(dh)));
  };
  const spr = (number, x, y, w = 1, h = 1) => sspr((number % 16) * 8, Math.floor(number / 16) * 8, w * 8, h * 8, x, y, w * 8, h * 8);
  const print = (value, x, y, color = 7) => {
    ctx.fillStyle = palette[color & 15];
    ctx.font = value === 'UNBOUND' ? 'bold 12px monospace' : '6px monospace';
    ctx.textBaseline = 'top';
    ctx.fillText(String(value), Math.round(x), Math.round(y));
  };
  const btn = number => buttons.has(number);
  const btnp = number => justPressed.has(number);
  const music = () => {};
  const abs = Math.abs, max = Math.max, min = Math.min, sqrt = Math.sqrt, flr = Math.floor;
  const cos = turns => Math.cos(turns * Math.PI * 2);
  const sin = turns => -Math.sin(turns * Math.PI * 2);
  const atan2 = (x, y) => (Math.atan2(-y, x) / (Math.PI * 2) + 1) % 1;

  let animation_frame, ax, ay, burn_direction, burning, crash_reason, crash_timer, crashed, current_level, dx, dy, earth_escape_fuel, earth_solar_radius, fraction, fuel, fuel_color, game_started, gm, has_last_point, label_color, last_x, last_y, lesson_color, lesson_line, lesson_planet_x, lesson_planet_y, lesson_vx, lesson_vy, lesson_x, lesson_y, line1, line2, mars_encounter_radius, mars_exit_alignment, mars_exit_angle, mars_exit_radius, mars_failed, mars_lesson_clock, mars_lesson_step, mars_mission_fuel, mars_solar_radius, mars_stage, max_fuel, mission_briefing, mission_complete, mission_gm, mission_intro_timer, mission_thrust, moon_angle, moon_collision_radius, moon_encounter_radius, moon_missed, moon_mission_fuel, moon_orbit_radius, moon_orbit_speed, moon_x, moon_y, objective, orbit_label, planet_radius, planet_x, planet_y, point_is_visible, r, screen_x, screen_y, ship_radius, ship_screen_x, ship_screen_y, ship_vx, ship_vy, ship_x, ship_y, show_fuel, solar_earth_angle, solar_earth_x, solar_earth_y, solar_gm, solar_mars_angle, solar_mars_x, solar_mars_y, thrust, timing_moon_angle, timing_moon_x, timing_moon_y, timing_planet_x, timing_planet_y, timing_ship_vx, timing_ship_vy, timing_ship_x, timing_ship_y, title, tutorial_fuel, tutorial_gm, tutorial_message_duration, tutorial_step, tutorial_thrust, tutorial_timer, unbound_blink_period, unbound_flash_duration, unbound_flash_timer, view_scale, was_unbound, whole;
planet_x = 64;
planet_y = 64;
planet_radius = 10;
view_scale = 0.68;
tutorial_gm = 6.75;
mission_gm = 19.125;
gm = tutorial_gm;
tutorial_thrust = 0.0015;
mission_thrust = 0.003375;
thrust = tutorial_thrust;
tutorial_fuel = 0.24;
earth_escape_fuel = 0.30;
moon_mission_fuel = 0.225;
mars_mission_fuel = 0.60;
max_fuel = tutorial_fuel;
moon_orbit_radius = 56;
moon_orbit_speed = 0.001665;
moon_encounter_radius = 10;
moon_collision_radius = 10;
mars_exit_radius = 78;
mars_exit_angle = 0.97;
mars_exit_alignment = 0.87;
solar_gm = 13.5;
earth_solar_radius = 38;
mars_solar_radius = 58;
mars_encounter_radius = 10;
unbound_flash_duration = 90;
unbound_blink_period = 18;
tutorial_message_duration = 120;
ship_radius = 4;
function vector_length(x, y) {
let scale = max(abs(x), abs(y));
if (scale === 0) {
return 0;
}
let safe_x = x / scale;
let safe_y = y / scale;
return scale * sqrt(safe_x * safe_x + safe_y * safe_y);
}
function clear_crash() {
crashed = false;
crash_timer = 0;
crash_reason = "";
}
function start_crash(reason) {
crashed = true;
crash_timer = 0;
crash_reason = reason;
burning = 0;
ship_vx = 0;
ship_vy = 0;
}
function setup_tutorial() {
current_level = 1;
gm = tutorial_gm;
thrust = tutorial_thrust;
planet_radius = 10;
mission_briefing = false;
let start_r = 36;
ship_x = planet_x + start_r;
ship_y = planet_y;
ship_vx = 0;
ship_vy = sqrt(gm / start_r);
max_fuel = tutorial_fuel;
fuel = max_fuel;
was_unbound = false;
unbound_flash_timer = 0;
tutorial_step = 1;
tutorial_timer = 0;
mission_intro_timer = 0;
mission_complete = false;
clear_crash();
}
function setup_orbit_lesson() {
current_level = 2;
gm = tutorial_gm;
thrust = tutorial_thrust;
planet_radius = 10;
mission_briefing = false;
lesson_planet_x = 48;
lesson_planet_y = 62;
let apoapsis = 42;
let periapsis = 20;
let semi_major_axis = (apoapsis + periapsis) / 2;
lesson_x = lesson_planet_x + apoapsis;
lesson_y = lesson_planet_y;
lesson_vx = 0;
lesson_vy = sqrt(gm * (2 / apoapsis - 1 / semi_major_axis));
}
function setup_earth_escape() {
current_level = 3;
gm = mission_gm;
thrust = mission_thrust;
planet_radius = 10;
mission_briefing = true;
let apoapsis = 44;
let periapsis = 24;
let semi_major_axis = (apoapsis + periapsis) / 2;
ship_x = planet_x + apoapsis;
ship_y = planet_y;
ship_vx = 0;
ship_vy = sqrt(gm * (2 / apoapsis - 1 / semi_major_axis));
max_fuel = earth_escape_fuel;
fuel = max_fuel;
was_unbound = false;
unbound_flash_timer = 0;
tutorial_step = 0;
tutorial_timer = 0;
mission_intro_timer = 0;
mission_complete = false;
clear_crash();
}
function setup_moon_mission() {
current_level = 5;
gm = mission_gm;
thrust = mission_thrust;
planet_radius = 10;
mission_briefing = true;
let start_r = 30;
ship_x = planet_x + start_r;
ship_y = planet_y;
ship_vx = 0;
ship_vy = sqrt(gm / start_r);
moon_angle = 0.90;
update_moon_position();
max_fuel = moon_mission_fuel;
fuel = max_fuel;
was_unbound = false;
unbound_flash_timer = 0;
tutorial_step = 0;
tutorial_timer = 0;
mission_intro_timer = 0;
mission_complete = false;
moon_missed = false;
clear_crash();
}
function setup_moon_lesson() {
current_level = 4;
gm = mission_gm;
thrust = mission_thrust;
planet_radius = 10;
mission_briefing = false;
timing_planet_x = 64;
timing_planet_y = 52;
let apoapsis = 44;
let periapsis = 22;
let semi_major_axis = (apoapsis + periapsis) / 2;
timing_ship_x = timing_planet_x - periapsis;
timing_ship_y = timing_planet_y;
timing_ship_vx = 0;
timing_ship_vy = -sqrt(gm * (2 / periapsis - 1 / semi_major_axis));
timing_moon_angle = 0.12;
update_timing_moon_position();
}
function setup_mars_lesson() {
current_level = 6;
gm = mission_gm;
thrust = mission_thrust;
planet_radius = 10;
mission_briefing = false;
mars_lesson_step = 1;
mars_lesson_clock = 0;
}
function setup_mars_mission() {
current_level = 7;
mars_stage = 1;
gm = mission_gm;
thrust = mission_thrust;
planet_radius = 10;
mission_briefing = true;
let start_r = 30;
ship_x = planet_x + start_r;
ship_y = planet_y;
ship_vx = 0;
ship_vy = sqrt(gm / start_r);
moon_angle = 0.22;
update_moon_position();
max_fuel = mars_mission_fuel;
fuel = max_fuel;
was_unbound = false;
unbound_flash_timer = 0;
mission_intro_timer = 0;
mission_complete = false;
mars_failed = false;
clear_crash();
}
function setup_solar_transfer() {
mars_stage = 2;
gm = solar_gm;
thrust = mission_thrust;
planet_radius = 6;
mission_briefing = false;
solar_earth_angle = 0;
solar_mars_angle = 0.30;
update_solar_bodies();
ship_x = planet_x + earth_solar_radius;
ship_y = planet_y;
ship_vx = 0;
ship_vy = sqrt(gm / earth_solar_radius);
was_unbound = false;
unbound_flash_timer = 0;
mission_intro_timer = 180;
clear_crash();
}
function reset_ship() {
if (current_level === 7) {
setup_mars_mission();
} else if (current_level === 6) {
setup_mars_lesson();
} else if (current_level === 5) {
setup_moon_mission();
} else if (current_level === 4) {
setup_moon_lesson();
} else if (current_level === 3) {
setup_earth_escape();
} else if (current_level === 2) {
setup_orbit_lesson();
} else {
setup_tutorial();
}
}
function update_mars_lesson() {
mars_lesson_clock = (mars_lesson_clock + 0.0015) % 1;
}
function update_solar_bodies() {
let full_turn = 6.28318;
let earth_speed = sqrt(solar_gm / earth_solar_radius) / earth_solar_radius / full_turn;
let mars_speed = sqrt(solar_gm / mars_solar_radius) / mars_solar_radius / full_turn;
solar_earth_angle = (solar_earth_angle + earth_speed) % 1;
solar_mars_angle = (solar_mars_angle + mars_speed) % 1;
solar_earth_x = planet_x + cos(solar_earth_angle) * earth_solar_radius;
solar_earth_y = planet_y - sin(solar_earth_angle) * earth_solar_radius;
solar_mars_x = planet_x + cos(solar_mars_angle) * mars_solar_radius;
solar_mars_y = planet_y - sin(solar_mars_angle) * mars_solar_radius;
}
function update_timing_moon_position() {
timing_moon_x = timing_planet_x + cos(timing_moon_angle) * 44;
timing_moon_y = timing_planet_y - sin(timing_moon_angle) * 44;
}
function update_moon_lesson() {
timing_moon_angle = (timing_moon_angle + moon_orbit_speed) % 1;
update_timing_moon_position();
let dx = timing_planet_x - timing_ship_x;
let dy = timing_planet_y - timing_ship_y;
let r = vector_length(dx, dy);
let gravity = gm / (r * r);
timing_ship_vx = timing_ship_vx + gravity * dx / r;
timing_ship_vy = timing_ship_vy + gravity * dy / r;
timing_ship_x = timing_ship_x + timing_ship_vx;
timing_ship_y = timing_ship_y + timing_ship_vy;
}
function update_moon_position() {
moon_x = planet_x + cos(moon_angle) * moon_orbit_radius;
moon_y = planet_y - sin(moon_angle) * moon_orbit_radius;
}
function update_moon() {
moon_angle = (moon_angle + moon_orbit_speed) % 1;
update_moon_position();
}
function update_orbit_lesson() {
let dx = lesson_planet_x - lesson_x;
let dy = lesson_planet_y - lesson_y;
let r = vector_length(dx, dy);
let gravity = gm / (r * r);
lesson_vx = lesson_vx + gravity * dx / r;
lesson_vy = lesson_vy + gravity * dy / r;
lesson_x = lesson_x + lesson_vx;
lesson_y = lesson_y + lesson_vy;
dx = lesson_planet_x - lesson_x;
dy = lesson_planet_y - lesson_y;
r = vector_length(dx, dy);
if (r <= planet_radius + ship_radius) {
setup_orbit_lesson();
}
}
function _init() {
animation_frame = 0;
game_started = false;
setup_tutorial();
music(0, 1000, 7);
}
function _update() {
animation_frame = (animation_frame + 1) % 60;
burning = 0;
if (! game_started) {
if (btnp(3)) {
game_started = true;
setup_tutorial();
}
return;
}
if (unbound_flash_timer > 0) {
unbound_flash_timer = unbound_flash_timer - 1;
}
if (mission_intro_timer > 0) {
mission_intro_timer = mission_intro_timer - 1;
}
if (mission_briefing) {
if (btnp(3)) {
mission_briefing = false;
}
return;
}
if (crashed) {
crash_timer = crash_timer + 1;
if (btnp(2)) {
reset_ship();
}
return;
}
if (current_level === 1 && tutorial_step === 4) {
if (unbound_flash_timer <= 0 && btnp(3)) {
setup_orbit_lesson();
return;
}
}
if (current_level === 2) {
if (btnp(3)) {
setup_earth_escape();
} else {
update_orbit_lesson();
}
return;
}
if (current_level === 3 && btnp(2)) {
setup_earth_escape();
return;
} else if (current_level === 5 && btnp(2)) {
setup_moon_mission();
return;
} else if (current_level === 7 && btnp(2)) {
setup_mars_mission();
return;
}
if (current_level === 3 && mission_complete) {
if (unbound_flash_timer <= 0 && btnp(3)) {
setup_moon_lesson();
return;
}
}
if (current_level === 4) {
if (btnp(3)) {
setup_moon_mission();
} else {
update_moon_lesson();
}
return;
}
if (current_level === 5) {
update_moon();
if (mission_complete && btnp(3)) {
setup_mars_lesson();
return;
}
}
if (current_level === 6) {
update_mars_lesson();
if (btnp(3)) {
if (mars_lesson_step === 1) {
mars_lesson_step = 2;
} else {
setup_mars_mission();
}
}
return;
}
if (current_level === 7) {
if (mars_failed) {
return;
} else if (mars_stage === 1) {
update_moon();
} else {
update_solar_bodies();
}
}
if (tutorial_step === 1 && (btn(5) || btn(4))) {
tutorial_step = 2;
tutorial_timer = tutorial_message_duration;
} else if (tutorial_step === 2) {
tutorial_timer = tutorial_timer - 1;
if (tutorial_timer <= 0) {
tutorial_step = 3;
}
}
let dx = planet_x - ship_x;
let dy = planet_y - ship_y;
let r = vector_length(dx, dy);
if (r <= planet_radius + ship_radius) {
if (current_level === 7 && mars_stage === 2) {
start_crash("sun impact");
} else {
start_crash("earth impact");
}
return;
}
if (current_level === 5 && ! mission_complete) {
let moon_dx = moon_x - ship_x;
let moon_dy = moon_y - ship_y;
let moon_distance = vector_length(moon_dx, moon_dy);
if (moon_distance <= moon_encounter_radius) {
mission_complete = true;
}
} else if (current_level === 7 && mars_stage === 1) {
let moon_dx = moon_x - ship_x;
let moon_dy = moon_y - ship_y;
let moon_distance = vector_length(moon_dx, moon_dy);
if (moon_distance <= moon_collision_radius) {
start_crash("moon impact");
return;
}
} else if (current_level === 7 && mars_stage === 2) {
let mars_dx = solar_mars_x - ship_x;
let mars_dy = solar_mars_y - ship_y;
let mars_distance = vector_length(mars_dx, mars_dy);
if (mars_distance <= mars_encounter_radius) {
mission_complete = true;
}
}
let gravity = gm / (r * r);
let ax = gravity * dx / r;
let ay = gravity * dy / r;
let burn_direction = 0;
if (btn(5) && ! btn(4)) {
burn_direction = 1;
} else if (btn(4) && ! btn(5)) {
burn_direction = -1;
}
if (burn_direction !== 0 && fuel > 0) {
let speed = vector_length(ship_vx, ship_vy);
if ((speed > 0)) {
let burn = min(thrust, fuel);
ax = ax + burn_direction * burn * ship_vx / speed;
ay = ay + burn_direction * burn * ship_vy / speed;
fuel = fuel - burn;
if (burn_direction === 1) {
burning = 1;
}
}
}
ship_vx = ship_vx + ax;
ship_vy = ship_vy + ay;
ship_x = ship_x + ship_vx;
ship_y = ship_y + ship_vy;
dx = planet_x - ship_x;
dy = planet_y - ship_y;
r = vector_length(dx, dy);
if (r <= planet_radius + ship_radius) {
if (current_level === 7 && mars_stage === 2) {
start_crash("sun impact");
} else {
start_crash("earth impact");
}
return;
}
let speed2 = ship_vx * ship_vx + ship_vy * ship_vy;
let escape_speed2 = 2 * gm / r;
let is_unbound = speed2 > escape_speed2;
if (is_unbound && ! was_unbound) {
unbound_flash_timer = unbound_flash_duration;
if (current_level === 1) {
tutorial_step = 4;
} else if (current_level === 3) {
mission_complete = true;
}
}
if (current_level === 5 && ! mission_complete) {
if (is_unbound && r > moon_orbit_radius + 24) {
moon_missed = true;
}
}
if (current_level === 7 && mars_stage === 1 && is_unbound) {
if (r > mars_exit_radius) {
let exit_x = ship_x - planet_x;
let exit_y = ship_y - planet_y;
let target_x = cos(mars_exit_angle);
let target_y = -sin(mars_exit_angle);
let alignment = (exit_x * target_x + exit_y * target_y) / r;
if (alignment >= mars_exit_alignment) {
setup_solar_transfer();
return;
} else {
mars_failed = "wrong departure";
return;
}
}
} else if (current_level === 7 && mars_stage === 2 && ! mission_complete) {
if (is_unbound && r > mars_solar_radius + 25) {
mars_failed = "missed mars";
}
}
was_unbound = is_unbound;
}
function percent(value, reference) {
return flr(value / reference * 100 + 0.5);
}
function rounded(n) {
let whole = flr(n);
let fraction = flr((n - whole) * 1000 + 0.5);
if (fraction >= 1000) {
whole = whole + 1;
fraction = 0;
}
return whole + fraction / 1000;
}
function print_centered(text, y, color) {
let x = 64 - text.length * 2;
print(text, x, y, color);
}
function draw_tutorial() {
let line1 = "";
let line2 = "";
if (tutorial_step === 1) {
line1 = "x key: prograde burn";
line2 = "z key: retrograde burn";
} else if (tutorial_step === 2) {
line1 = "fuel is limited";
line2 = "watch current orbit";
} else if (tutorial_step === 3) {
line1 = "velocity > escape";
line2 = "opens the orbit";
} else if (tutorial_step === 4 && unbound_flash_timer <= 0) {
line1 = "tutorial complete";
line2 = "down key: orbit lesson";
}
if (line1 !== "") {
rectfill(10, 109, 118, 127, 0);
print_centered(line1, 112, 7);
print_centered(line2, 120, 6);
}
}
function draw_title_screen() {
print("UNBOUND", 37, 17, 0);
print("UNBOUND", 36, 16, 10);
sspr(0, 0, 32, 32, 48, 43, 32, 32);
if (animation_frame < 42) {
print_centered("down key: start", 94, 7);
}
}
function draw_mission_briefing() {
rectfill(8, 14, 120, 113, 0);
rect(8, 14, 120, 113, 13);
let title = "";
let objective = "";
if (current_level === 3) {
title = "mission 1";
objective = "escape the earth";
sspr(0, 0, 32, 32, 52, 39, 24, 24);
print_centered("open your orbit", 74, 6);
print_centered("choose the right timing", 82, 10);
} else if (current_level === 5) {
title = "mission 2";
objective = "reach the moon";
sspr(0, 0, 32, 32, 43, 42, 20, 20);
sspr(32, 0, 16, 16, 70, 44, 12, 12);
print_centered("match place and time", 74, 6);
print_centered("fuel is limited", 82, 10);
} else if (current_level === 7) {
title = "mission 3";
objective = "reach mars";
sspr(0, 0, 32, 32, 37, 43, 16, 16);
sspr(32, 0, 16, 16, 58, 46, 10, 10);
sspr(48, 0, 16, 16, 74, 44, 12, 12);
print_centered("avoid moon, escape earth", 70, 6);
print_centered("then transfer around sun", 78, 10);
print_centered("fuel carries between stages", 86, 8);
}
print_centered(title, 20, 7);
print_centered(objective, 29, 9);
print_centered("down key: begin", 101, 7);
}
function draw_mission_text() {
let line1 = "";
let line2 = "";
if (crashed) {
line1 = crash_reason;
line2 = "up key: restart";
} else if (current_level === 3) {
if (mission_complete && unbound_flash_timer <= 0) {
line1 = "mission complete";
line2 = "down key: timing lesson";
} else if (fuel <= 0 && ! was_unbound) {
line1 = "stranded";
line2 = "up key: retry mission";
} else if (mission_intro_timer > 0) {
line1 = "mission 1: earth escape";
line2 = "choose your burn timing";
}
} else if (current_level === 5) {
if (mission_complete) {
line1 = "lunar encounter";
line2 = "down key: mars lesson";
} else if (moon_missed) {
line1 = "miss";
line2 = "up key: retry mission";
} else if (fuel <= 0) {
line1 = "fuel empty";
line2 = "up: retry or keep coasting";
} else if (mission_intro_timer > 0) {
line1 = "mission 2: lunar transfer";
line2 = "meet the moving moon";
}
} else if (current_level === 7) {
if (mission_complete) {
line1 = "mars encounter";
line2 = "mission complete";
} else if (mars_failed) {
line1 = mars_failed;
line2 = "up key: retry mission";
} else if (mission_intro_timer > 0) {
if (mars_stage === 1) {
line1 = "mars departure";
line2 = "avoid moon, aim for mars";
} else {
line1 = "sun-centered transfer";
line2 = "meet the moving mars";
}
}
}
if (line1 !== "") {
rectfill(10, 109, 118, 127, 0);
print_centered(line1, 112, 7);
print_centered(line2, 120, 6);
}
}
function draw_crash(x, y) {
if (crash_timer < 6) {
spr(83, x - 4, y - 4);
} else if (crash_timer < 12) {
spr(84, x - 4, y - 4);
} else if (crash_timer < 24) {
spr(85, x - 4, y - 4);
}
}
function draw_engine_flame(x, y, vx, vy) {
let speed = vector_length(vx, vy);
if (speed <= 0 || burning === 0) {
return;
}
let exhaust_x = -vx / speed;
let exhaust_y = -vy / speed;
let pulse = flr(animation_frame / 2) % 3;
let base_x = x + exhaust_x * 4;
let base_y = y + exhaust_y * 4;
let mid_x = x + exhaust_x * (5 + pulse);
let mid_y = y + exhaust_y * (5 + pulse);
let tip_x = x + exhaust_x * (7 + pulse);
let tip_y = y + exhaust_y * (7 + pulse);
line(base_x, base_y, mid_x, mid_y, 10);
line(mid_x, mid_y, tip_x, tip_y, 9);
pset(tip_x, tip_y, 8);
}
function draw_orbit_lesson() {
oval(28, 33, 90, 91, 13);
sspr(0, 0, 32, 32, 40, 54, 16, 16);
let lesson_sprite = get_ship_sprite(lesson_vx, lesson_vy);
spr(lesson_sprite, lesson_x - 4, lesson_y - 4);
let dx = lesson_planet_x - lesson_x;
let dy = lesson_planet_y - lesson_y;
let r = vector_length(dx, dy);
let speed = vector_length(lesson_vx, lesson_vy);
let orbit_label = "moving between apsides";
let label_color = 6;
if (r < 24) {
orbit_label = "periapsis: fast";
label_color = 10;
} else if (r > 38) {
orbit_label = "apoapsis: slow";
label_color = 12;
}
print_centered("elliptical orbit", 4, 7);
print_centered("speed: " + rounded(speed * 30) + " px/s", 12, 6);
print_centered(orbit_label, 92, label_color);
rectfill(5, 99, 123, 126, 0);
print_centered("near earth = faster", 101, 10);
print_centered("prograde works best there", 108, 6);
print_centered("down key: start mission", 116, 7);
}
function draw_moon_lesson() {
circ(timing_planet_x, timing_planet_y, 44, 5);
oval(42, 21, 108, 83, 13);
sspr(0, 0, 32, 32, timing_planet_x - 8, timing_planet_y - 8, 16, 16);
sspr(32, 0, 16, 16, timing_moon_x - 4, timing_moon_y - 4, 8, 8);
let timing_sprite = get_ship_sprite( timing_ship_vx, timing_ship_vy);
spr(timing_sprite, timing_ship_x - 4, timing_ship_y - 4);
let moon_dx = timing_moon_x - timing_ship_x;
let moon_dy = timing_moon_y - timing_ship_y;
let distance = vector_length(moon_dx, moon_dy);
let earth_dx = timing_ship_x - timing_planet_x;
let earth_dy = timing_ship_y - timing_planet_y;
let earth_distance = vector_length(earth_dx, earth_dy);
let lesson_line = "crossing is not enough";
let lesson_color = 10;
if (distance < moon_encounter_radius) {
lesson_line = "same place + same time!";
lesson_color = 11;
} else if (earth_distance > 40) {
lesson_line = "ship crossed, moon elsewhere";
lesson_color = 8;
}
print_centered("encounter timing", 3, 7);
print_centered(lesson_line, 94, lesson_color);
rectfill(5, 101, 123, 126, 0);
print_centered("orbits can cross and miss", 103, 6);
print_centered("watch the moon's phase", 110, 10);
print_centered("down key: moon mission", 118, 7);
}
function draw_mars_lesson() {
let cx = 64;
let cy = 49;
if (mars_lesson_step === 1) {
let moon_a = mars_lesson_clock + 0.2;
let moon_x = cx + cos(moon_a) * 34;
let moon_y = cy - sin(moon_a) * 34;
let target_x = cx + cos(mars_exit_angle) * 47;
let target_y = cy - sin(mars_exit_angle) * 47;
circ(cx, cy, 34, 5);
line(cx, cy, target_x, target_y, 9);
sspr(0, 0, 32, 32, cx - 8, cy - 8, 16, 16);
sspr(32, 0, 16, 16, moon_x - 4, moon_y - 4, 8, 8);
sspr(48, 0, 16, 16, target_x - 4, target_y - 4, 8, 8);
print_centered("earth departure", 3, 7);
rectfill(5, 99, 123, 126, 0);
print_centered("moon is now an obstacle", 102, 8);
print_centered("escape toward mars", 109, 9);
print_centered("down key: next page", 117, 7);
} else {
let earth_a = mars_lesson_clock * 1.4;
let mars_a = mars_lesson_clock + 0.18;
let earth_x = cx + cos(earth_a) * 25;
let earth_y = cy - sin(earth_a) * 25;
let mars_x = cx + cos(mars_a) * 42;
let mars_y = cy - sin(mars_a) * 42;
circ(cx, cy, 25, 5);
circ(cx, cy, 42, 5);
circfill(cx, cy, 5, 10);
sspr(0, 0, 32, 32, earth_x - 4, earth_y - 4, 8, 8);
sspr(48, 0, 16, 16, mars_x - 4, mars_y - 4, 8, 8);
print_centered("patched conics", 3, 7);
rectfill(5, 99, 123, 126, 0);
print_centered("sun becomes the reference", 102, 10);
print_centered("save fuel for mars burn", 109, 6);
print_centered("down key: start mission", 117, 7);
}
}
function draw_mars_direction() {
let target_x = planet_x + cos(mars_exit_angle) * 68 * view_scale;
let target_y = planet_y - sin(mars_exit_angle) * 68 * view_scale;
let line_x = planet_x + cos(mars_exit_angle) * 17 * view_scale;
let line_y = planet_y - sin(mars_exit_angle) * 17 * view_scale;
line(line_x, line_y, target_x, target_y, 9);
sspr(48, 0, 16, 16, target_x - 4, target_y - 4, 8, 8);
print("mars", target_x - 7, target_y + 5, 9);
}
function draw_solar_system() {
circ(planet_x, planet_y, earth_solar_radius * view_scale, 5);
circ(planet_x, planet_y, mars_solar_radius * view_scale, 5);
let earth_x = planet_x + (solar_earth_x - planet_x) * view_scale;
let earth_y = planet_y + (solar_earth_y - planet_y) * view_scale;
let mars_x = planet_x + (solar_mars_x - planet_x) * view_scale;
let mars_y = planet_y + (solar_mars_y - planet_y) * view_scale;
sspr(0, 0, 32, 32, earth_x - 3, earth_y - 3, 6, 6);
sspr(48, 0, 16, 16, mars_x - 4, mars_y - 4, 8, 8);
}
function get_ship_sprite(vx, vy) {
let angle = atan2(vx, vy);
let direction = flr(angle * 8 + 0.5) % 8;
return 64 + (10 - direction) % 8;
}
function draw_current_orbit() {
let rx = ship_x - planet_x;
let ry = ship_y - planet_y;
let r = vector_length(rx, ry);
let speed2 = ship_vx * ship_vx + ship_vy * ship_vy;
let position_dot_velocity = rx * ship_vx + ry * ship_vy;
let angular_momentum = rx * ship_vy - ry * ship_vx;
let ex = ((speed2 - gm / r) * rx - position_dot_velocity * ship_vx) / gm;
let ey = ((speed2 - gm / r) * ry - position_dot_velocity * ship_vy) / gm;
let p = angular_momentum * angular_momentum / gm;
let orbit_steps = 64;
let draw_limit = 120;
let has_last_point = false;
let last_x = 0;
let last_y = 0;
for (let i = 0; i <= orbit_steps; i++) {
let angle = i / orbit_steps;
let ux = cos(angle);
let uy = sin(angle);
let denominator = 1 + ex * ux + ey * uy;
let point_is_visible = false;
let screen_x = 0;
let screen_y = 0;
if (denominator > 0.03) {
let orbit_r = p / denominator;
if (orbit_r < draw_limit) {
screen_x = planet_x + ux * orbit_r * view_scale;
screen_y = planet_y + uy * orbit_r * view_scale;
point_is_visible = true;
}
}
if (point_is_visible) {
if (has_last_point) {
line(last_x, last_y, screen_x, screen_y, 13);
}
last_x = screen_x;
last_y = screen_y;
has_last_point = true;
} else {
has_last_point = false;
}
}
}
function draw_moon() {
circ(planet_x, planet_y, moon_orbit_radius * view_scale, 5);
let moon_screen_x = planet_x + (moon_x - planet_x) * view_scale;
let moon_screen_y = planet_y + (moon_y - planet_y) * view_scale;
sspr(32, 0, 16, 16, moon_screen_x - 4, moon_screen_y - 4, 8, 8);
}
function _draw() {
cls(1);
if (! game_started) {
draw_title_screen();
return;
}
if (mission_briefing) {
draw_mission_briefing();
return;
}
if (current_level === 2) {
draw_orbit_lesson();
return;
}
if (current_level === 4) {
draw_moon_lesson();
return;
}
if (current_level === 6) {
draw_mars_lesson();
return;
}
if (! crashed) {
draw_current_orbit();
}
if (current_level === 5) {
draw_moon();
} else if (current_level === 7) {
if (mars_stage === 1) {
draw_moon();
draw_mars_direction();
} else {
draw_solar_system();
}
}
let ship_screen_x = ship_x - planet_x;
let ship_screen_y = ship_y - planet_y;
let planet_screen_size = planet_radius * view_scale * 2;
ship_screen_x = planet_x + ship_screen_x * view_scale;
ship_screen_y = planet_y + ship_screen_y * view_scale;
let earth_x = planet_x - planet_screen_size / 2;
let earth_y = planet_y - planet_screen_size / 2;
let ship_sprite = get_ship_sprite(ship_vx, ship_vy);
if (current_level === 7 && mars_stage === 2) {
circfill(planet_x, planet_y, planet_screen_size / 2, 10);
} else {
sspr(0, 0, 32, 32, earth_x, earth_y, planet_screen_size, planet_screen_size);
}
if (crashed) {
draw_crash(ship_screen_x, ship_screen_y);
} else {
draw_engine_flame(ship_screen_x, ship_screen_y, ship_vx, ship_vy);
spr(ship_sprite, ship_screen_x - 4, ship_screen_y - 4);
}
let dx = planet_x - ship_x;
let dy = planet_y - ship_y;
let r = vector_length(dx, dy);
let speed = vector_length(ship_vx, ship_vy);
let escape_speed = sqrt(2 * gm / r);
let speed_per_second = speed * 30;
let escape_per_second = escape_speed * 30;
let fuel_percent = percent(fuel, max_fuel);
let fuel_color = 8;
if (fuel_percent >= 60) {
fuel_color = 11;
} else if (fuel_percent > 20) {
fuel_color = 10;
}
print("velocity: " + rounded(speed_per_second) + " px/s", 2, 2, 7);
print("escape:   " + rounded(escape_per_second) + " px/s", 2, 9, 7);
let show_fuel = true;
if (fuel <= 0) {
show_fuel = animation_frame % 12 < 6;
}
if (show_fuel) {
print("fuel:     " + fuel_percent + "%", 2, 16, fuel_color);
}
if (current_level === 3 || current_level === 5 || current_level === 7) {
print("up: restart", 83, 24, 6);
}
if (current_level === 7) {
if (mars_stage === 1) {
print("ref: earth", 87, 31, 9);
} else {
print("ref: sun", 95, 31, 10);
}
}
draw_tutorial();
draw_mission_text();
if (unbound_flash_timer > 0) {
let blink_phase = unbound_flash_timer % unbound_blink_period;
if (blink_phase < unbound_blink_period / 2) {
rectfill(47, 57, 80, 68, 0);
print("UNBOUND", 50, 60, 10);
}
}
}

  function press(number) {
    if (!buttons.has(number)) justPressed.add(number);
    buttons.add(number);
    canvas.focus();
  }
  function release(number) { buttons.delete(number); }
  document.addEventListener('keydown', event => {
    const number = keyMap[event.code];
    if (number === undefined) return;
    event.preventDefault();
    press(number);
  });
  document.addEventListener('keyup', event => {
    const number = keyMap[event.code];
    if (number === undefined) return;
    event.preventDefault();
    release(number);
  });
  window.addEventListener('blur', () => { buttons.clear(); justPressed.clear(); });
  document.querySelectorAll('[data-button]').forEach(control => {
    const number = Number(control.dataset.button);
    control.addEventListener('pointerdown', event => { event.preventDefault(); control.setPointerCapture(event.pointerId); press(number); });
    control.addEventListener('pointerup', event => { event.preventDefault(); release(number); });
    control.addEventListener('pointercancel', () => release(number));
    control.addEventListener('lostpointercapture', () => release(number));
  });
  canvas.addEventListener('pointerdown', () => canvas.focus());

  const audio = document.getElementById('music');
  const audioButton = document.getElementById('audio-toggle');
  audioButton.addEventListener('click', async () => {
    if (audio.paused) {
      await audio.play();
      audioButton.textContent = 'Music on';
      audioButton.setAttribute('aria-pressed', 'true');
    } else {
      audio.pause();
      audioButton.textContent = 'Music off';
      audioButton.setAttribute('aria-pressed', 'false');
    }
  });

  function frame(timestamp) {
    accumulator += Math.min(100, timestamp - lastFrame);
    lastFrame = timestamp;
    while (accumulator >= 1000 / 30) {
      _update();
      justPressed.clear();
      accumulator -= 1000 / 30;
    }
    _draw();
    requestAnimationFrame(frame);
  }

  const image = new Image();
  image.onload = () => {
    const sheet = document.createElement('canvas');
    sheet.width = 128;
    sheet.height = 128;
    const sheetContext = sheet.getContext('2d');
    sheetContext.drawImage(image, 0, 0);
    const data = sheetContext.getImageData(0, 0, 128, 128);
    for (let i = 0; i < data.data.length; i += 4) {
      if (data.data[i] === 0 && data.data[i + 1] === 0 && data.data[i + 2] === 0) data.data[i + 3] = 0;
    }
    sheetContext.putImageData(data, 0, 0);
    sprites = sheet;
    _init();
    requestAnimationFrame(frame);
  };
  image.src = './sprites.png';
})();
