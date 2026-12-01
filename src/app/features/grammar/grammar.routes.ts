import { Routes } from "@angular/router";
import { VocabularyStudyComponent } from "./vocabulary/vocabulary-study/vocabulary-study.component";

export const GRAMMAR_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'vocabulary' },
  { path: 'vocabulary', component: VocabularyStudyComponent },
];
