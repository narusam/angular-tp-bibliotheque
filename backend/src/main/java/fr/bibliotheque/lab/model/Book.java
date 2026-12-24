package fr.bibliotheque.lab.model;

public record Book(long id, String title, String genre, int publicationYear, long authorId) {}
