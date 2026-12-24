package fr.bibliotheque.lab.model;

/** {@code callNumber} compte les appels reçus : il sert à voir si un cache fonctionne. */
public record Stats(int bookCount, int authorCount, long callNumber) {}
