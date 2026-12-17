import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router, Routes } from '@angular/router';
import { catchError, of } from 'rxjs';
import { MemberService } from '../../core/api/member.service';
import { librarianGuard } from '../../core/guards/librarian.guard';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';
import { Member } from '../../core/models';

/** Resolver déclaré directement dans le fichier de routes (pratique quand il est court). */
const memberResolver: ResolveFn<Member> = (route) => {
  const router = inject(Router);
  return inject(MemberService)
    .getById(Number(route.paramMap.get('id')))
    .pipe(catchError(() => of(new RedirectCommand(router.parseUrl('/members')))));
};

export const MEMBERS_ROUTES: Routes = [
  {
    path: '',
    title: 'Membres · Bibliothèque',
    loadComponent: () => import('./member-list/member-list').then((m) => m.MemberList),
  },
  {
    // Garde appliquée à un groupe de routes : `canActivateChild` protège tous les enfants.
    path: '',
    canActivateChild: [librarianGuard],
    children: [
      {
        path: 'new',
        title: 'Nouveau membre · Bibliothèque',
        loadComponent: () => import('./member-form/member-form').then((m) => m.MemberForm),
        canDeactivate: [unsavedChangesGuard],
      },
      {
        path: ':id/edit',
        title: 'Modifier un membre · Bibliothèque',
        loadComponent: () => import('./member-form/member-form').then((m) => m.MemberForm),
        canDeactivate: [unsavedChangesGuard],
        resolve: { member: memberResolver },
      },
    ],
  },
];
