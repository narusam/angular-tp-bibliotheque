package fr.bibliotheque.lab.model;

/** Tâche longue. {@code progress} va de 0 à 100. */
public record ExportJob(long id, Status status, int progress) {

  public enum Status {
    EN_COURS,
    TERMINE
  }
}
