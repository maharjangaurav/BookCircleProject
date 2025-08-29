import { apiGet, apiPost, apiPatch, apiDelete } from "./client";

export const BooksAPI = {
  // Basic book operations
  list: () => apiGet("/api/books/"),   // fetch all books
  getById: (id) => apiGet(`/api/books/${id}/`), // get single book details
  create: (data) => apiPost("/api/books/", data), // add new book (writer)
  update: (id, data) => apiPatch(`/api/books/${id}/`, data), // update book
  delete: (id) => apiDelete(`/api/books/${id}/`), // delete book
  
  // Search and filter operations
  search: (query) => apiGet(`/api/books/?search=${encodeURIComponent(query)}`),
  filter: (params) => {
    const queryString = Object.entries(params)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
    return apiGet(`/api/books/?${queryString}`);
  },
  
  // Premium content operations
  getPremiumContent: (bookId) => apiGet(`/api/books/${bookId}/premium/`),
};
