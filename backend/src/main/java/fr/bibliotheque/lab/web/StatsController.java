package fr.bibliotheque.lab.web;

import fr.bibliotheque.lab.data.Library;
import fr.bibliotheque.lab.model.Stats;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class StatsController {

  private final Library library;
  private final AtomicLong calls = new AtomicLong();

  StatsController(Library library) {
    this.library = library;
  }

  /** Le numéro d'appel augmente à chaque requête REÇUE : pratique pour vérifier un cache. */
  @GetMapping("/api/lab/stats")
  Stats stats() {
    Latency.waitFor(700);
    return new Stats(
        library.bookCount(), library.allAuthors().size(), calls.incrementAndGet());
  }
}
