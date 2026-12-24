// The two renderers sampled the same 4,800-tick Newton recording.
// Cue points are the frames nearest paired impacts at ticks 133, 574, 2618 and 2865.
const byID = id => document.getElementById(id);
const fps = 30;
const last = 299;
const hits = [8, 36, 164, 179];
const videos = [byID("a"), byID("b")];
const switches = [byID("rtx"), byID("gl")];
const player = byID("player");
const seek = byID("track");
const play = byID("toggle");
const statusLine = byID("status");
const markers = hits.map(frame => {
  const m = document.createElement("i");
  m.style.left = (100 * frame / last) + "%";
  byID("markers").append(m);
  return m;
});

let video = videos[0];
let frame = 0;
let desiredTime = null;
let running = false;
let ended = false;
let progressID = 0;
let playID = 0;
let messageID = 0;
let fadeID = 0;
video.controls = false;
byID("transport").hidden = false;
byID("splash").hidden = false;

function status(message, delay = 0) {
  clearTimeout(messageID);
  statusLine.hidden = true;
  if (message) messageID = setTimeout(() => {
    statusLine.textContent = message;
    statusLine.hidden = false;
  }, delay);
}

function position(n) {
  frame = Math.max(0, Math.min(last, n));
  byID("frame").textContent = String(frame).padStart(3,"0");
  byID("elapsed").textContent = ended ? "0:10" : "0:0" + Math.floor(frame / fps);
  seek.value = frame;
  const impact = hits.indexOf(frame);
  seek.setAttribute("aria-valuetext", "Frame " + frame + (impact >= 0 ? ", impact " + (impact + 1) : ""));
  seek.style.setProperty("--progress", (100 * frame / last) + "%");
  markers.forEach((m, i) => m.classList.toggle("near", hits[i] === frame));
  byID("prev").disabled = frame === 0;
  byID("next").disabled = frame === last;
}

function displayTransport() {
  const label = running ? "Pause" : ended ? "Replay" : "Play";
  play.setAttribute("aria-label",label);
  play.title = label + " (Space)";
  byID("stop").toggleAttribute("hidden", !running);
  byID("run").toggleAttribute("hidden", running || ended);
  byID("again").toggleAttribute("hidden", !ended);
  wake();
}

function refresh() {
  if (!running) return;
  if (desiredTime === null && !video.seeking) {
    const now = Math.min(last, Math.floor(video.currentTime * fps + 0.0001));
    if (now !== frame) position(now);
  }
  progressID = requestAnimationFrame(refresh);
}

function pause() {
  running = false;
  playID++;
  video.pause();
  cancelAnimationFrame(progressID);
  displayTransport();
}

function playMovie() {
  const id = ++playID;
  running = true;
  ended = false;
  byID("splash").hidden = true;
  displayTransport();
  if (video.readyState < 2) status("Loading film…", 300);
  video.play().catch(() => {
    if (playID !== id) return;
    pause();
    status(video.error ? "This film is unavailable. Try the other renderer." : "Press play to continue.");
  });
  cancelAnimationFrame(progressID);
  refresh();
}

function setTime(time) {
  desiredTime = time;
  if (video.readyState) {
    video.currentTime = time;
    desiredTime = null;
  } else {
    video.preload = "auto";
    if (!video.error) status("Loading film…", 260);
  }
}

function step(n) {
  pause();
  ended = n >= last;
  byID("splash").hidden = true;
  position(n);
  displayTransport();
  // Seek inside the desired frame to avoid rounding to its predecessor.
  setTime((frame + 0.25) / fps);
}

function toggle() {
  if (running) return pause();
  if (ended) step(0);
  playMovie();
}

function changeRenderer(index) {
  if (video === videos[index]) return;
  const start = running;
  const time = Math.min((last + 0.75) / fps, desiredTime ?? video.currentTime);
  pause();
  video = videos[index];
  videos.forEach((item, i) => {
    item.setAttribute("aria-hidden", String(i !== index));
    switches[i].setAttribute("aria-pressed", String(i === index));
  });
  status("");
  if (video.error) {
    status("This film is unavailable. Try the other renderer.");
    return;
  }
  setTime(time);
  if (start) playMovie();
}

videos.forEach((v, i) => {
  switches[i].onclick = () => changeRenderer(i);
  v.onloadedmetadata = () => {
    if (v === video && desiredTime !== null) setTime(desiredTime);
  };
  v.onplaying = v.oncanplay = () => { if (v === video) status(""); };
  v.onwaiting = () => { if (v === video && running) status("Buffering…", 300); };
  v.onended = () => {
    if (v !== video || !v.ended) return;
    ended = true;
    pause();
    position(last);
  };
  v.onerror = () => {
    if (v !== video) return;
    pause();
    status("This film is unavailable. Try the other renderer.");
  };
});

byID("screen").onclick = play.onclick = toggle;
byID("prev").onclick = () => step(frame - 1);
byID("next").onclick = () => step(frame + 1);
byID("impact").onclick = () => step(hits.find(f => f > frame) ?? hits[0]);
seek.oninput = () => step(+seek.value);
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

const full = byID("full");
function wake() {
  player.classList.remove("quiet");
  clearTimeout(fadeID);
  if (document.fullscreenElement && running) {
    fadeID = setTimeout(() => player.classList.add("quiet"), 1800);
  }
}
player.addEventListener("pointermove", wake);
player.addEventListener("pointerdown", wake);
player.addEventListener("focusin", wake);
if (!document.fullscreenEnabled && !video.webkitEnterFullscreen) full.hidden = true;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.fullscreenEnabled) await player.requestFullscreen();
    else video.webkitEnterFullscreen();
  } catch { status("Full screen unavailable on this device."); }
};
document.addEventListener("fullscreenchange", () => {
  wake();
  const expanded = !!document.fullscreenElement;
  const label = expanded ? "Exit full screen" : "Full screen";
  full.title = label + " (F)";
  full.setAttribute("aria-label",label);
  byID("wide").setAttribute("d", expanded
    ? "M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21"
    : "M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15");
});
document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  if (event.key === "ArrowLeft") step(frame - 1);
  else if (event.key === "ArrowRight") step(frame + 1);
  else if (event.key === "Home") step(0);
  else if (event.key === "End") step(last);
  else if ((event.key === " " && event.target.tagName !== "BUTTON") || event.key.toLowerCase() === "k") {
    if (!event.repeat) toggle();
  } else if (event.key.toLowerCase() === "i") byID("impact").click();
  else if (event.key.toLowerCase() === "f" && !full.hidden) full.click();
  else return;
  event.preventDefault();
});
position(0);
