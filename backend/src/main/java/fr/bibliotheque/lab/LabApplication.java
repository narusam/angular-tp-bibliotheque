package fr.bibliotheque.lab;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/** Point d'entrée. {@code @EnableScheduling} active le {@code @Scheduled} des notifications. */
@SpringBootApplication
@EnableScheduling
public class LabApplication {

  public static void main(String[] args) {
    SpringApplication.run(LabApplication.class, args);
  }
}
