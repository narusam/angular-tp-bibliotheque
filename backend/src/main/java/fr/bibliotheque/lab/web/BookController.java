package fr.bibliotheque.lab.web;

import fr.bibliotheque.lab.data.Library;
import fr.bibliotheque.lab.model.Author;
import fr.bibliotheque.lab.model.Book;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/lab")
class BookController {

  private static final Logger log = LoggerFactory.getLogger(BookController.class);

  private final Library library;

  BookController(Library library) {
    this.library = library;
  }

  /**
   * Recherche volontairement piégée : plus le texte est COURT, plus la réponse est LENTE.
   *
   * <p>En tapant « lune », la réponse de « l » (1,6 s) arrive donc après celle de « lune » (0,4 s).
   * C'est ce qui arrive en vrai quand une recherche large demande plus de travail au serveur.
   */
  @GetMapping("/books")
  List<Book> search(@RequestParam(defaultValue = "") String q) {
    long delay = Math.max(200, 2000 - 400L * q.length());
    log.info("Recherche '{}' : reponse dans {} ms", q, delay);
    Latency.waitFor(delay);
    return library.searchBooks(q);
  }

  @GetMapping("/books/{id}")
  Book book(@PathVariable long id) {
    Latency.waitFor(500);
    return library.findBook(id).orElseThrow(() -> notFound("Livre", id));
  }

  @GetMapping("/authors")
  List<Author> authors() {
    Latency.waitFor(800);
    return library.allAuthors();
  }

  @GetMapping("/authors/{id}")
  Author author(@PathVariable long id) {
    Latency.waitFor(500);
    return library.findAuthor(id).orElseThrow(() -> notFound("Auteur", id));
  }

  private static ResponseStatusException notFound(String what, long id) {
    return new ResponseStatusException(HttpStatus.NOT_FOUND, what + " " + id + " introuvable");
  }
}
