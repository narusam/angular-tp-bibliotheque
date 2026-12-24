package fr.bibliotheque.lab.model;

/** Un {@code record} suffit pour une donnée immuable : Spring le convertit tout seul en JSON. */
public record Author(long id, String firstName, String lastName, String nationality) {}
