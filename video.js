let player;
let videoActual = "jNQXAC9IVRw";
let playerListo = false;

function getVideoId(url) {
  if (url.includes("v=")) {
    return url.split("v=")[1].split("&")[0];
  } else if (url.includes("youtu.be/")) {
    return url.split("youtu.be/")[1].split("?")[0];
  }
  return url;
}

function onYouTubeIframeAPIReady() {
  player = new YT.Player('player', {
    videoId: videoActual,
    playerVars: { 
      autoplay: 0,
      loop: 0,
      origin: 'http://127.0.0.1:5500',
    },
    events: {
      onReady: function(e) {
        playerListo = true;
        e.target.setVolume(50);
        e.target.mute();
        e.target.playVideo();
        actualizarInfo();

        // Si ya pasó el captcha antes, reproduce directamente
        if (sessionStorage.getItem("captchaPasado")) {
          document.getElementById("pantallaInicio").style.display = "none";
          player.unMute();
          player.setVolume(50);
          player.playVideo();
        }
      },
      onStateChange: function(e) {
        if (e.data === 0) {
          const url = document.getElementById("inputURL").value;
          if (url !== "") {
            videoActual = getVideoId(url);
            player.loadVideoById(videoActual);
            setTimeout(actualizarInfo, 1500);
            document.getElementById("inputURL").value = "";
          } else {
            player.playVideo();
          }
        }
      },
      onError: function(e) {
        if (e.data === 150 || e.data === 101) {
          const aviso = document.createElement("div");
          aviso.textContent = "⚠️ Este vídeo no se puede reproducir aquí";
          aviso.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: red;
            color: white;
            padding: 10px 20px;
            border-radius: 10px;
            z-index: 99999;
            font-size: 16px;
          `;
          document.body.appendChild(aviso);
          setTimeout(function() { aviso.remove(); }, 2000);
        }
      }
    }
  });
}

function actualizarInfo() {
  const info = player.getVideoData();
  document.getElementById("titulo").textContent = info.title;
  document.getElementById("thumbnail").src = 
    `https://img.youtube.com/vi/${videoActual}/0.jpg`;
}

document.getElementById("btnPlay").addEventListener("click", function() {
  if (player.getPlayerState() === 1) {
    player.pauseVideo();
  } else {
    player.playVideo();
  }
});

document.getElementById("sliderVolumen").addEventListener("input", function() {
  player.setVolume(this.value);
});

document.getElementById("btnCambiar").addEventListener("click", function() {
  const url = document.getElementById("inputURL").value;
  if (url !== "") {
    videoActual = getVideoId(url);
    player.loadVideoById(videoActual);
    setTimeout(function() {
      player.playVideo();
      setTimeout(actualizarInfo, 500);
    }, 1000);
  }
});

// Solo un evento del captcha, limpio y correcto
document.getElementById("captchaCheck").addEventListener("change", function() {
  if (this.checked) {
    setTimeout(function() {
      document.getElementById("pantallaInicio").style.display = "none";
      sessionStorage.setItem("captchaPasado", "true");
      setTimeout(function() {
        if (player && playerListo) {
          player.unMute();
          player.setVolume(50);
          player.playVideo();
        }
      }, 500);
    }, 1000);
  }
});