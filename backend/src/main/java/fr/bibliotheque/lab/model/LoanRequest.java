package fr.bibliotheque.lab.model;

/** Corps attendu par {@code POST /api/lab/loans}. */
public record LoanRequest(long bookId, String memberName) {}
