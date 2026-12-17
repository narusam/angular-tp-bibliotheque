/** Entrées du menu latéral. Les décrire dans un tableau évite de dupliquer le HTML. */
export interface NavItem {
  label: string;
  icon: string;
  path: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Tableau de bord', icon: 'dashboard', path: '/dashboard' },
  { label: 'Livres', icon: 'menu_book', path: '/books' },
  { label: 'Auteurs', icon: 'history_edu', path: '/authors' },
  { label: 'Membres', icon: 'group', path: '/members' },
  { label: 'Emprunts', icon: 'swap_horiz', path: '/loans' },
  { label: 'Ma liste de lecture', icon: 'bookmarks', path: '/reading-list' },
  { label: 'Labo communication', icon: 'science', path: '/lab' },
];
