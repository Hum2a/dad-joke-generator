export interface Joke {
  id: string;
  joke: string;
}

export interface DadjokeOptions {
  /** Skip the network and use the built-in joke list. */
  offline?: boolean;
  /** Custom fetch implementation. Defaults to the global `fetch`. */
  fetch?: typeof fetch;
  signal?: AbortSignal;
}

export interface SearchOptions extends DadjokeOptions {
  page?: number;
  limit?: number;
}

export interface SearchPage {
  current_page: number;
  limit: number;
  next_page: number;
  previous_page: number;
  results: Joke[];
  search_term: string;
  status: number;
  total_jokes: number;
  total_pages: number;
}

export interface DadjokeFn {
  (options?: DadjokeOptions): Promise<Joke>;
  search(term: string, options?: SearchOptions): Promise<SearchPage>;
  byId(id: string, options?: DadjokeOptions): Promise<Joke>;
}
