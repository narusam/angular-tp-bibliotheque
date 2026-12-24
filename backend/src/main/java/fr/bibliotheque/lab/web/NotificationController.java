package fr.bibliotheque.lab.web;

import fr.bibliotheque.lab.model.Notification;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/**
 * Temps réel avec SSE (Server-Sent Events) : la réponse HTTP reste ouverte et le serveur y écrit un
 * message quand il veut. Plus simple qu'un WebSocket quand seul le serveur parle.
 */
@RestController
class NotificationController {

  private static final Logger log = LoggerFactory.getLogger(NotificationController.class);

  private static final List<String> MESSAGES =
      List.of(
          "« 1984 » vient d'être rendu",
          "Nouvelle réservation pour « Fondation »",
          "Un emprunt arrive à échéance demain",
          "« La Peste » est de nouveau disponible");

  /** Un émetteur par navigateur connecté. */
  private final List<SseEmitter> clients = new CopyOnWriteArrayList<>();

  private final AtomicLong nextId = new AtomicLong(1);

  @GetMapping(path = "/api/lab/notifications/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  SseEmitter stream() {
    SseEmitter client = new SseEmitter(0L); // 0 = pas de limite de durée
    client.onCompletion(() -> disconnect(client));
    client.onError(error -> disconnect(client));
    clients.add(client);
    log.info("Client SSE connecte ({} au total)", clients.size());
    return client;
  }

  /** Toutes les 2 secondes, envoie une notification à tous les clients connectés. */
  @Scheduled(fixedRate = 2000)
  void broadcast() {
    if (clients.isEmpty()) {
      return;
    }
    long id = nextId.getAndIncrement();
    String message = MESSAGES.get((int) (id % MESSAGES.size()));
    Notification notification =
        new Notification(id, message, LocalTime.now().truncatedTo(ChronoUnit.SECONDS));

    for (SseEmitter client : clients) {
      try {
        client.send(notification, MediaType.APPLICATION_JSON);
      } catch (Exception e) {
        // On ne découvre le départ d'un client qu'en essayant de lui écrire.
        disconnect(client);
      }
    }
  }

  private void disconnect(SseEmitter client) {
    if (clients.remove(client)) {
      log.info("Client SSE deconnecte ({} restants)", clients.size());
    }
  }
}
