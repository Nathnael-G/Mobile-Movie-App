const ACCESS_TOKEN = process.env.EXPO_PUBLIC_TMDB_ACCESS_TOKEN;

export const TMDB_Config = {
  BASE_URL: "https://api.themoviedb.org/3",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${ACCESS_TOKEN}`,
  },
};

const tmdbRequest = async (endpoint: string) => {
  if (!ACCESS_TOKEN) {
    throw new Error("TMDB access token is missing. Check your .env file.");
  }

  const response = await fetch(endpoint, {
    method: "GET",
    headers: TMDB_Config.headers,
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("TMDB API error:", response.status, data);
    throw new Error(
      data.status_message || `TMDB request failed: ${response.status}`,
    );
  }

  return data;
};

export const fetchMovies = async ({ query }: { query: string }) => {
  const endpoint = query.trim()
    ? `${TMDB_Config.BASE_URL}/search/movie?query=${encodeURIComponent(query.trim())}`
    : `${TMDB_Config.BASE_URL}/discover/movie?sort_by=popularity.desc`;

  const data = await tmdbRequest(endpoint);

  return data.results;
};

export const fetchMovieDetails = async (
  movieId: string,
): Promise<MovieDetails> => {
  return await tmdbRequest(`${TMDB_Config.BASE_URL}/movie/${movieId}`);
};
