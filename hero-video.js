/* ===== Heritage Quest — hero-video.js =====
   Valorant-style trailer: picture <-> looping video, with mute + volume.
   Separate file: does not touch script.js, ui.js or the Supabase code. */
(function () {
  "use strict";

  /* Change to false if you want the page to start with the picture only */
  var START_WITH_VIDEO = true;

  var media = document.getElementById("heroMedia");
  var video = document.getElementById("heroVideo");
  if (!media || !video) return;

  var modeBtn = document.getElementById("vidMode");
  var muteBtn = document.getElementById("vidMute");
  var vol = document.getElementById("vidVol");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var videoOn = false;

  /* ---------- Icons ---------- */
  var SPEAKER = '<path d="M3 9v6h4l5 4V5L7 9H3z"/>';
  var ARC1 = '<path d="M16 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  var ARC2 = '<path d="M19 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  var SLASH = '<path d="M4 4l16 16" fill="none" stroke="#1c2226" stroke-width="4.5" stroke-linecap="round"/>' +
              '<path d="M4 4l16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  var CAMERA = '<path d="M3 7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2.5l5-2.5v10l-5-2.5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';

  function icon(path) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' + path + "</svg>";
  }

  /* Browsers only autoplay muted video, so start muted */
  video.muted = true;
  video.volume = 0.5;

  /* ---------- Sync the buttons with the real state ---------- */
  function syncMode() {
    var label = videoOn ? "Switch to picture" : "Switch to video";
    modeBtn.innerHTML = icon(videoOn ? CAMERA : CAMERA + SLASH);
    modeBtn.setAttribute("aria-label", label);
    modeBtn.setAttribute("aria-pressed", String(videoOn));
    modeBtn.setAttribute("title", label);
  }

  function syncVolume() {
    var silent = video.muted || video.volume === 0;
    var label = silent ? "Unmute trailer" : "Mute trailer";
    var glyph = silent ? SPEAKER + SLASH : (video.volume < 0.5 ? SPEAKER + ARC1 : SPEAKER + ARC1 + ARC2);
    muteBtn.innerHTML = icon(glyph);
    muteBtn.setAttribute("aria-label", label);
    muteBtn.setAttribute("title", label);
    vol.value = silent ? 0 : video.volume;
  }

  /* ---------- Picture <-> video ---------- */
  function setVideo(on) {
    videoOn = on;
    media.classList.toggle("video-on", on);
    if (on) {
      var p = video.play();
      if (p && p.catch) {
        p.catch(function (err) {
          /* Only fall back to the picture if the browser blocked playback */
          if (err && err.name === "NotAllowedError") setVideo(false);
        });
      }
    } else {
      video.pause();
      media.classList.remove("is-playing");
    }
    syncMode();
  }

  /* Fade the video in once it is really playing */
  video.addEventListener("playing", function () {
    if (videoOn) media.classList.add("is-playing");
  });
  video.addEventListener("volumechange", syncVolume);

  /* Video file missing or unsupported: keep the picture only */
  var source = video.querySelector("source");
  if (source) source.addEventListener("error", function () { media.classList.add("no-video"); });
  video.addEventListener("error", function () { media.classList.add("no-video"); });

  /* ---------- Clicks ---------- */
  modeBtn.addEventListener("click", function () { setVideo(!videoOn); });

  muteBtn.addEventListener("click", function () {
    if (video.muted || video.volume === 0) {
      video.muted = false;
      if (video.volume === 0) video.volume = 0.5;
    } else {
      video.muted = true;
    }
  });

  vol.addEventListener("input", function () {
    var v = Number(vol.value);
    video.volume = v;
    video.muted = v === 0;
  });

  /* ---------- Start ---------- */
  syncVolume();
  setVideo(START_WITH_VIDEO && !reduceMotion);
})();