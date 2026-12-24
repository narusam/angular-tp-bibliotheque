package fr.bibliotheque.lab.model;

import java.time.LocalTime;

public record Notification(long id, String message, LocalTime sentAt) {}
