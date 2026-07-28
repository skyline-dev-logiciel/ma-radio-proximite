# 1. La playlist en lecture aléatoire
musiques = playlist(mode="random", "/var/lib/liquidsoap/music")

# 2. Le direct (Mixxx)
live = input.http(max_buffer=5.0, "http://icecast:8000/live")

# 3. On rend les sources "infallibles" avec du blanc pour éviter l'erreur
musiques_safe = fallback([musiques, blank()])
live_safe = fallback([live, blank()])

# 4. Bascule : Live en priorité, sinon la musique
radio = fallback(track_sensitive=false, [live_safe, musiques_safe])

# 5. Envoi vers Icecast
output.icecast(
  %mp3,
  host="icecast",
  port=8000,
  password="monmotdepasse",
  mount="/stream",
  radio
)