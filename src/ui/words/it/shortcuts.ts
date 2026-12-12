// The table's keyboard shortcuts in Italian, typed against en/shortcuts.ts. The keys keep the letters the keyboard has (S, Z).
import type { shortcuts as english } from "../en/shortcuts.ts";
import type { WordsOf } from "../types.ts";

const KEYS: Readonly<Record<string, string>> = {
  space: "Spazio",
  digits: "Da 1 a 9",
  arrows: "Sinistra / Destra",
  enter: "Invio",
  up: "Freccia su",
  down: "Freccia giù",
  alt: "Tieni premuto Alt (Opzione su Mac)",
  z: "Z",
  ctrlZ: "Ctrl+Z o Cmd+Z",
  escape: "Esc",
  pauses: "S",
  help: "?",
};

const DOES: Readonly<Record<string, string>> = {
  space: "Preme il pulsante principale della barra: conferma, passa o il passo successivo. Premi di nuovo se chiede due volte.",
  digits: "Preme gli altri pulsanti della barra, contando da sinistra, come Salta alla prossima pausa o Annulla.",
  arrows: "Alza la mano e scorre le sue carte.",
  enter: "Con la mano alzata con le frecce, apre la carta alzata come un clic. Premi di nuovo Invio per giocarla.",
  up: "Mostra grande la carta alzata, anche se l'ha alzata il mouse. Chiude una carta già grande.",
  down: "Abbassa la mano, come Esc. Chiude una carta mostrata grande.",
  alt: "Mostra grande la carta sotto il puntatore. Rilascia per rimetterla a posto.",
  z: "Annulla l'ultima mossa.",
  ctrlZ: "Annulla l'ultima mossa.",
  escape: "Chiude il pannello, il menu o la carta in cima.",
  pauses: "Apre il pannello Pause, per scegliere dove si ferma il tavolo.",
  help: "Mostra questo elenco.",
};

export const shortcuts: WordsOf<typeof english> = {
  shortcutKeys: (id: string) => KEYS[id] ?? id,
  shortcutDoes: (id: string) => DOES[id] ?? id,
  shortcutsNote: "Un pulsante raggiunto con Tab tiene Invio e Spazio per sé. Spazio, i numeri e le frecce non fanno nulla durante la replica di un attacco o con un menu, un pannello o una carta aperti. Nella schermata di avanzamento della missione, e mentre una carta rivelata aspetta, Spazio è Continua.",
  shortcutsOffNote: "Le scorciatoie da tastiera sono disattivate. Funzionano solo Esc e Ctrl+Z o Cmd+Z.",
  shortcutsOnWhere: "Attivale in Impostazioni, Gioco.",
};
