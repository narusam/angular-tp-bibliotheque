import { TestBed } from '@angular/core/testing';
import { CounterDisplay } from './counter-display';

/** Tester un composant : ses input() (setInput) et ses output() (subscribe). */
describe('CounterDisplay', () => {
  it("affiche l'input count et émet resetRequested au clic", async () => {
    const fixture = TestBed.createComponent(CounterDisplay);
    fixture.componentRef.setInput('count', 6); // équivalent de [count]="6" chez le parent
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('6');
    expect(el.textContent).toContain("c'est beaucoup");

    let emitted: number | undefined;
    fixture.componentInstance.resetRequested.subscribe((value) => (emitted = value));
    el.querySelector('button')!.click();

    expect(emitted).toBe(6);
  });
});
