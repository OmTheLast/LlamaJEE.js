'use strict';
const ui = id => document.getElementById(id);
const player = window.mountMotionPlayer(document);
const presets = [
  'y1(t) = 20t - 5t²\ny2(t) = 20(t-1) - 5(t-1)², t≥1',
  'y1(t) = 20t - 5t²\ny2(t) = 30(t-1) - 5(t-1)², t≥1',
  'y(t) = 45 - 4.905t²',
  'y(t) = 6t - 0.81t²'
];
function load(text, initial=false) {
  player.pause();
  ui('notice').className = '';
  try {
    const equations = Motion.extract(text);
    player.setScene(Motion.scene(equations), initial);
    ui('notice').textContent = equations===text.trim() ? '' : 'Plotted only the standalone height equations. Check the time limits.';
  } catch (error) {
    ui('notice').className = 'error';
    ui('notice').textContent = error.message+' Previous plot unchanged.';
    return;
  }
}
ui('apply').onclick = () => load(ui('source').value);
ui('preset').onchange = e => {
  ui('source').value = presets[e.target.selectedIndex];
  load(ui('source').value);
};
ui('source').oninput = () => {
  player.pause();
  ui('preset').selectedIndex = presets.length;
  ui('notice').className = '';
  ui('notice').textContent = 'Plot to apply these edits. The previous scene is paused.';
};
ui('source').value = presets[0];
load(presets[0],true);
