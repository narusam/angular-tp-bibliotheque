package fr.bibliotheque.lab.web;

import fr.bibliotheque.lab.model.Loan;
import fr.bibliotheque.lab.model.LoanRequest;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Emprunts. Tomcat traite plusieurs requêtes EN MÊME TEMPS (un thread par requête), d'où la liste
 * et le compteur « thread-safe » : une simple {@code ArrayList} pourrait perdre des éléments.
 */
@RestController
@RequestMapping("/api/lab/loans")
class LoanController {

  private static final Logger log = LoggerFactory.getLogger(LoanController.class);

  private final List<Loan> loans = new CopyOnWriteArrayList<>();
  private final AtomicLong nextId = new AtomicLong(1);

  @GetMapping
  List<Loan> all() {
    return loans;
  }

  /** Lent (1,5 s) pour laisser le temps de double-cliquer ou d'annuler côté navigateur. */
  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  Loan create(@RequestBody LoanRequest request) {
    Loan loan =
        new Loan(
            nextId.getAndIncrement(),
            request.bookId(),
            request.memberName(),
            LocalTime.now().truncatedTo(ChronoUnit.SECONDS));
    Latency.waitFor(1500);
    // Même si le navigateur a annulé la requête entre-temps, on arrive ici et on enregistre.
    loans.add(loan);
    log.info("Emprunt {} enregistre (livre {})", loan.id(), loan.bookId());
    return loan;
  }

  /** Vide la liste, pour recommencer une expérience. */
  @DeleteMapping
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void clear() {
    loans.clear();
  }
}
