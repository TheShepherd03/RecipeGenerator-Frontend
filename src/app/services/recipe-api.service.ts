import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api-url.token';
import { Area, Category, Recipe, RecipeSummary, SearchMode } from '../models/recipe.model';

/** Typed access to the RecipeGen API. Components never call HttpClient directly. */
@Injectable({ providedIn: 'root' })
export class RecipeApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_URL);

  search(query: string, by: SearchMode): Observable<RecipeSummary[]> {
    return this.http.get<RecipeSummary[]>(`${this.baseUrl}/recipes/search`, {
      params: { q: query, by },
    });
  }

  random(): Observable<Recipe> {
    return this.http.get<Recipe>(`${this.baseUrl}/recipes/random`);
  }

  recipe(id: string): Observable<Recipe> {
    return this.http.get<Recipe>(`${this.baseUrl}/recipes/${encodeURIComponent(id)}`);
  }

  categories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`);
  }

  recipesByCategory(name: string): Observable<RecipeSummary[]> {
    return this.http.get<RecipeSummary[]>(
      `${this.baseUrl}/categories/${encodeURIComponent(name)}/recipes`,
    );
  }

  areas(): Observable<Area[]> {
    return this.http.get<Area[]>(`${this.baseUrl}/areas`);
  }

  recipesByArea(name: string): Observable<RecipeSummary[]> {
    return this.http.get<RecipeSummary[]>(
      `${this.baseUrl}/areas/${encodeURIComponent(name)}/recipes`,
    );
  }
}
