import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { MemberService } from '../../../core/api/member.service';
import { Member, MEMBERSHIP_LABELS, MembershipType } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { FullNamePipe } from '../../../shared/pipes/full-name.pipe';
import { MemberSummary } from '../member-summary/member-summary';

/** Les deux critères de filtre combinés. */
interface MemberFilter {
  text: string;
  type: MembershipType | 'ALL';
}

/**
 * Liste des membres : table avec filtre, tri et pagination **côté client**.
 *
 * Différence avec la liste des livres (côté serveur) : ici on charge TOUS les membres
 * une fois, puis tout se passe en mémoire :
 * - le FILTRE est un simple `computed` sur des signals ;
 * - le TRI et la PAGINATION sont délégués à `MatTableDataSource`, relié au MatSort et au
 *   MatPaginator de la vue.
 * Idéal pour quelques centaines de lignes ; au-delà, préférer la pagination serveur.
 *
 * Mise en page multi-panneaux : un tiroir (`mat-drawer`) s'ouvre à droite avec le résumé
 * du membre sélectionné.
 */
@Component({
  selector: 'app-member-list',
  imports: [
    DatePipe,
    RouterLink,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatTooltipModule,
    MatSidenavModule,
    PageHeader,
    FullNamePipe,
    MemberSummary,
  ],
  templateUrl: './member-list.html',
  styleUrl: './member-list.scss',
})
export class MemberList {
  private readonly memberService = inject(MemberService);
  private readonly confirm = inject(ConfirmService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  protected readonly labels = MEMBERSHIP_LABELS;
  protected readonly types = Object.keys(MEMBERSHIP_LABELS) as MembershipType[];
  protected readonly columns = ['name', 'email', 'membershipType', 'memberSince', 'active'];

  /** Tous les membres chargés depuis l'API. */
  private readonly members = signal<Member[]>([]);
  protected readonly filter = signal<MemberFilter>({ text: '', type: 'ALL' });
  protected readonly selected = signal<Member | null>(null);

  protected readonly count = computed(() => this.members().length);

  /** Membres qui passent le filtre : recalculé si `members` OU `filter` change. */
  protected readonly filtered = computed(() => {
    const { text, type } = this.filter();
    const term = text.trim().toLowerCase();
    return this.members().filter(
      (m) =>
        `${m.firstName} ${m.lastName} ${m.email}`.toLowerCase().includes(term) &&
        (type === 'ALL' || m.membershipType === type),
    );
  });

  protected readonly dataSource = new MatTableDataSource<Member>([]);

  /**
   * `viewChild` renvoie un SIGNAL vers un élément de NOTRE template.
   * Fini `@ViewChild` + `ngAfterViewInit` : un `effect` qui lit ce signal s'exécute dès
   * que la vue est prête.
   */
  private readonly paginator = viewChild.required(MatPaginator);
  private readonly sort = viewChild.required(MatSort);

  constructor() {
    // Colonne « name » : on trie sur le nom de famille.
    this.dataSource.sortingDataAccessor = (member, column) =>
      column === 'name' ? member.lastName : String(member[column as keyof Member] ?? '');

    // Brancher le paginator et le tri dès qu'ils existent dans la vue.
    effect(() => {
      this.dataSource.paginator = this.paginator();
      this.dataSource.sort = this.sort();
    });

    // Synchroniser la table avec la liste filtrée (signal → objet non-signal : rôle d'un effect).
    effect(() => {
      this.dataSource.data = this.filtered();
      this.paginator().firstPage();
    });

    // `takeUntilDestroyed()` sans argument : possible car on est dans le constructeur
    // (contexte d'injection). La souscription est coupée à la destruction du composant.
    this.memberService
      .getAll()
      .pipe(takeUntilDestroyed())
      .subscribe((members) => this.members.set(members));
  }

  /**
   * Dans une cellule de table, `let m` est de type `any` (mat-table ne type pas ses lignes).
   * Passer par une méthode typée redonne la sécurité du typage.
   */
  protected membershipLabel(member: Member): string {
    return MEMBERSHIP_LABELS[member.membershipType];
  }

  protected onText(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.filter.update((f) => ({ ...f, text }));
  }

  protected onType(type: MembershipType | 'ALL'): void {
    this.filter.update((f) => ({ ...f, type }));
  }

  protected select(member: Member): void {
    // Re-cliquer sur la ligne sélectionnée ferme le tiroir.
    this.selected.update((current) => (current?.id === member.id ? null : member));
  }

  /** Réaction à l'output `edit` de l'enfant MemberSummary. */
  protected onEdit(member: Member): void {
    void this.router.navigate(['/members', member.id, 'edit']);
  }

  protected async remove(member: Member, event: Event): Promise<void> {
    event.stopPropagation();
    const ok = await this.confirm.ask({
      title: 'Supprimer ce membre ?',
      message: `${member.firstName} ${member.lastName} sera supprimé.`,
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!ok) {
      return;
    }
    this.memberService.delete(member.id).subscribe(() => {
      // Nouvelle référence de tableau → `filtered` puis la table se mettent à jour.
      this.members.update((list) => list.filter((m) => m.id !== member.id));
      if (this.selected()?.id === member.id) {
        this.selected.set(null);
      }
      this.notifications.success('Membre supprimé.');
    });
  }
}
