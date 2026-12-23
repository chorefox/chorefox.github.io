// The demo video loads only when someone presses play.
document.querySelectorAll('.player[data-video]').forEach(function (box) {
  var button = box.querySelector('.play');
  if (!button) return;
  button.addEventListener('click', function () {
    var poster = box.querySelector('img');
    var video = document.createElement('video');
    video.src = box.getAttribute('data-video');
    video.controls = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    if (poster) video.poster = poster.currentSrc || poster.src;
    box.replaceChildren(video);
    var playing = video.play();
    if (playing && playing.catch) playing.catch(function () {});
    video.focus();
  });
});
