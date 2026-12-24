package fr.bibliotheque.lab.web;

/** Simule un serveur lent. À ne jamais faire dans une vraie application, évidemment. */
final class Latency {

  private Latency() {}

  static void waitFor(long millis) {
    try {
      Thread.sleep(millis);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
  }
}
