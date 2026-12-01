import { Routes } from "@angular/router";
import { ListComponent } from './list/list.component';
import { StudyComponent } from './kanji-study/kanji-study.component';
import { KanjiLayoutComponent } from "./kanji-layout/kanji-layout.component";

export const KANJI_ROUTES: Routes = [
  {
    path: '',
    component: KanjiLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', component: StudyComponent },
      { path: 'cards', component: ListComponent },
    ],
  },
];