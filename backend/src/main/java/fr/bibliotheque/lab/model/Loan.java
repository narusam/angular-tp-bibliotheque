package fr.bibliotheque.lab.model;

import java.time.LocalTime;

public record Loan(long id, long bookId, String memberName, LocalTime createdAt) {}
