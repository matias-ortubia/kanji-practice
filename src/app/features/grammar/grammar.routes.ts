import { Routes } from "@angular/router";
import { VocabularyStudyComponent } from "./vocabulary/vocabulary-study/vocabulary-study.component";
import { GrammarLayoutComponent } from "./grammar-layout.component";
import { KeigoStudyComponent } from "./keigo/keigo-study/keigo-study.component";

export const GRAMMAR_ROUTES: Routes = [
  {
    path: '',
    component: GrammarLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'vocabulario' },
      { path: 'vocabulario', component: VocabularyStudyComponent },
      { path: 'keigo', component: KeigoStudyComponent },
    ],
  },
];
