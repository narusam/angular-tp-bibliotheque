package fr.bibliotheque.lab.data;

import fr.bibliotheque.lab.model.Author;
import fr.bibliotheque.lab.model.Book;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

/**
 * Le « dépôt » de données : de simples listes en mémoire, sans base de données.
 *
 * <p>Dans un vrai projet, cette classe serait une interface {@code JpaRepository}. Les contrôleurs
 * ne verraient pas la différence.
 */
@Repository
public class Library {

  private final List<Author> authors =
      List.of(
          new Author(1, "Victor", "Hugo", "Française"),
          new Author(2, "Albert", "Camus", "Française"),
          new Author(3, "George", "Orwell", "Britannique"),
          new Author(4, "Jules", "Verne", "Française"),
          new Author(5, "Isaac", "Asimov", "Américaine"),
          new Author(6, "Agatha", "Christie", "Britannique"));

  private final List<Book> books =
      List.of(
          new Book(1, "Les Misérables", "ROMAN", 1862, 1),
          new Book(2, "Notre-Dame de Paris", "ROMAN", 1831, 1),
          new Book(3, "L'Étranger", "ROMAN", 1942, 2),
          new Book(4, "La Peste", "ROMAN", 1947, 2),
          new Book(5, "1984", "SCIENCE_FICTION", 1949, 3),
          new Book(6, "La Ferme des animaux", "FABLE", 1945, 3),
          new Book(7, "Vingt mille lieues sous les mers", "AVENTURE", 1870, 4),
          new Book(8, "Le Tour du monde en quatre-vingts jours", "AVENTURE", 1872, 4),
          new Book(9, "De la Terre à la Lune", "SCIENCE_FICTION", 1865, 4),
          new Book(10, "Fondation", "SCIENCE_FICTION", 1951, 5),
          new Book(11, "Les Robots", "SCIENCE_FICTION", 1950, 5),
          new Book(12, "La Fin de l'éternité", "SCIENCE_FICTION", 1955, 5),
          new Book(13, "Le Crime de l'Orient-Express", "POLICIER", 1934, 6),
          new Book(14, "Ils étaient dix", "POLICIER", 1939, 6),
          new Book(15, "Mort sur le Nil", "POLICIER", 1937, 6));

  public List<Book> searchBooks(String query) {
    String wanted = query.toLowerCase();
    return books.stream().filter(book -> book.title().toLowerCase().contains(wanted)).toList();
  }

  public Optional<Book> findBook(long id) {
    return books.stream().filter(book -> book.id() == id).findFirst();
  }

  public List<Author> allAuthors() {
    return authors;
  }

  public Optional<Author> findAuthor(long id) {
    return authors.stream().filter(author -> author.id() == id).findFirst();
  }

  public int bookCount() {
    return books.size();
  }
}
