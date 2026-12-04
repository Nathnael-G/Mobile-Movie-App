export const TMDB_Config = {
  BASE_URL: "https://api.themoviedb.org/3",
  API_KEY: process.env.EXPO_PUBLIC_MOVIE_API_KEY,
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_MOVIE_API_KEY}`,
  },
};

export const fetchMovies = async ({ query }: { query: string }) => {
  const endpoint = query
    ? `${TMDB_Config.BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
    : `${TMDB_Config.BASE_URL}/discover/movie?sort_by=popularity.desc`;
  const response = await fetch(endpoint, {
    method: "GET",
    headers: TMDB_Config.headers,
  });
  if (!response.ok) {
    throw new Error("Failed to fetch movies");
  }
  const data = await response.json();
  return data.results;
};

export const fetchMovieDetails = async (
  movieId: string,
): Promise<MovieDetails> => {
  try {
    const endpoint = `${TMDB_Config.BASE_URL}/movie/${movieId}?api_key=${TMDB_Config.API_KEY}`;
    const response = await fetch(endpoint, {
      method: "GET",
      headers: TMDB_Config.headers,
    });
    if (!response.ok) {
      throw new Error("Failed to fetch movie details");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
};
// const url = 'https://api.themoviedb.org/3/discover/movie?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc';
// const options = {
//   method: 'GET',
//   headers: {
//     accept: 'application/json',
//     Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJkZDcxMGI2NmRhZDM4YjY1YmVhNTkzNmJjMDBmOTIzNSIsIm5iZiI6MTc5NTc3NjE0OC4yMzgwMDAyLCJzdWIiOiI2YjA5NWU5NDJhNmY0YjExOTg1ZWE1NmUiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.izyFTIPZssZ24bKERx7rDFx82ldiSz6wp77_bRSt0XY'
//   }
// };

// fetch(url, options)
//   .then(res => res.json())
//   .then(json => console.log(json))
//   .catch(err => console.error(err));
