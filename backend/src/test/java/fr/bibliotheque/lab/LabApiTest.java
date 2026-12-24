package fr.bibliotheque.lab;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/** Vérifie les points d'entrée utilisés par le tutoriel, sans ouvrir de vrai port réseau. */
@SpringBootTest
@AutoConfigureMockMvc
class LabApiTest {

  @Autowired private MockMvc mvc;

  @Test
  void rechercheParTitre() throws Exception {
    mvc.perform(get("/api/lab/books").param("q", "LUNE"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(1)))
        .andExpect(jsonPath("$[0].title").value("De la Terre à la Lune"));
  }

  @Test
  void livreInconnuRenvoie404() throws Exception {
    mvc.perform(get("/api/lab/books/999"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.detail").value("Livre 999 introuvable"));
  }

  @Test
  void unstableReussitUneFoisSurTrois() throws Exception {
    mvc.perform(get("/api/lab/unstable")).andExpect(status().isServiceUnavailable());
    mvc.perform(get("/api/lab/unstable")).andExpect(status().isServiceUnavailable());
    mvc.perform(get("/api/lab/unstable")).andExpect(status().isOk());
  }

  @Test
  void empruntCreePuisListeVidee() throws Exception {
    mvc.perform(
            post("/api/lab/loans")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"bookId\":5,\"memberName\":\"Inès\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.bookId").value(5));
    mvc.perform(get("/api/lab/loans")).andExpect(jsonPath("$", hasSize(1)));

    mvc.perform(delete("/api/lab/loans")).andExpect(status().isNoContent());
    mvc.perform(get("/api/lab/loans")).andExpect(jsonPath("$", hasSize(0)));
  }

  @Test
  void exportDemarreEnCours() throws Exception {
    mvc.perform(post("/api/lab/exports"))
        .andExpect(status().isAccepted())
        .andExpect(jsonPath("$.status").value("EN_COURS"));
    mvc.perform(get("/api/lab/exports/1")).andExpect(status().isOk());
  }

  @Test
  void leFluxDeNotificationsResteOuvert() throws Exception {
    mvc.perform(get("/api/lab/notifications/stream")).andExpect(request().asyncStarted());
  }
}
