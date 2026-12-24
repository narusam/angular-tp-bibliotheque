package fr.bibliotheque.lab.web;

import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Les points d'entrée « à problèmes », pour s'entraîner à gérer les erreurs. */
@RestController
@RequestMapping("/api/lab")
class TroubleController {

  private static final Logger log = LoggerFactory.getLogger(TroubleController.class);

  private final AtomicLong attempts = new AtomicLong();

  /** Échoue deux fois, réussit la troisième, puis recommence. */
  @GetMapping("/unstable")
  Map<String, Object> unstable() {
    long attempt = attempts.incrementAndGet();
    boolean success = attempt % 3 == 0;
    log.info("/unstable, tentative {} : {}", attempt, success ? "OK" : "503");
    if (!success) {
      throw new ResponseStatusException(
          HttpStatus.SERVICE_UNAVAILABLE, "Service momentanément indisponible");
    }
    return Map.of("message", "Enfin une réponse !", "attempt", attempt);
  }

  /** Répond toujours, mais beaucoup trop tard : 5 secondes. */
  @GetMapping("/slow")
  Map<String, Object> slow() {
    Latency.waitFor(5000);
    return Map.of("message", "Réponse très lente");
  }
}
