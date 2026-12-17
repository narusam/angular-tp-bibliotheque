export type MembershipType = 'STANDARD' | 'PREMIUM' | 'ETUDIANT';

export const MEMBERSHIP_LABELS: Record<MembershipType, string> = {
  STANDARD: 'Standard',
  PREMIUM: 'Premium',
  ETUDIANT: 'Étudiant',
};

/** Personne à prévenir : exemple de liste dynamique dans un formulaire (FormArray). */
export interface EmergencyContact {
  name: string;
  phone: string;
}

export interface Member {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  /** Date au format ISO `AAAA-MM-JJ`, comme le renverrait un `LocalDate` Spring Boot. */
  memberSince: string;
  membershipType: MembershipType;
  active: boolean;
  /** Optionnel : les membres créés avant cette fonctionnalité n'en ont pas. */
  emergencyContacts?: EmergencyContact[];
}

export type MemberDraft = Omit<Member, 'id'>;
