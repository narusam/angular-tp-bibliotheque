package fr.bibliotheque.lab.web;

import fr.bibliotheque.lab.model.ExportJob;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Tâche longue : le client la démarre avec un POST, reçoit un numéro, puis demande régulièrement
 * où elle en est (« polling »).
 */
@RestController
@RequestMapping("/api/lab/exports")
class ExportController {

  private static final long DURATION_MS = 8000;

  /** Pour chaque export, l'instant où il a démarré. L'avancement se calcule à partir de là. */
  private final Map<Long, Long> startTimes = new ConcurrentHashMap<>();

  private final AtomicLong nextId = new AtomicLong(1);

  /** 202 Accepted : « j'ai bien reçu ta demande, mais ce n'est pas terminé ». */
  @PostMapping
  @ResponseStatus(HttpStatus.ACCEPTED)
  ExportJob start() {
    long id = nextId.getAndIncrement();
    startTimes.put(id, System.currentTimeMillis());
    return new ExportJob(id, ExportJob.Status.EN_COURS, 0);
  }

  @GetMapping("/{id}")
  ExportJob status(@PathVariable long id) {
    Long startedAt = startTimes.get(id);
    if (startedAt == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Export " + id + " introuvable");
    }
    long elapsed = System.currentTimeMillis() - startedAt;
    int progress = (int) Math.min(100, elapsed * 100 / DURATION_MS);
    return new ExportJob(
        id, progress == 100 ? ExportJob.Status.TERMINE : ExportJob.Status.EN_COURS, progress);
  }
}
