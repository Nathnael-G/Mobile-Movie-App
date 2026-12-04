import { Client, Databases, ID, Query } from "react-native-appwrite";

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_TABLE_ID!;
const SAVED_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_SAVED_TABLE_ID!;

const client = new Client()
  .setEndpoint("https://nyc.cloud.appwrite.io/v1")
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);
const database = new Databases(client);

export const saveMovie = async (movie: MovieDetails) => {
  if (!movie?.id) throw new Error("saveMovie: movie id is required");

  try {
    // Prevent duplicates: check if already saved by movie_id
    const existing = await database.listDocuments(
      DATABASE_ID,
      SAVED_COLLECTION_ID,
      [Query.equal("movie_id", movie.id), Query.limit(1)],
    );

    if (existing.documents.length > 0) {
      console.log("[saveMovie] already saved:", movie.id);
      return existing.documents[0]; // already saved
    }

    const doc = await database.createDocument(
      DATABASE_ID,
      SAVED_COLLECTION_ID,
      ID.unique(),
      {
        movie_id: movie.id,
        title: movie.title ?? "",
        poster_url: movie.poster_path
          ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
          : "",
        // user_id: user?.$id, // uncomment if you have auth
        $createdAt: new Date().toISOString(),
      },
    );

    return doc;
  } catch (error) {
    const e = error as any;
    console.error("[saveMovie] Appwrite error:", {
      message: e?.message,
      code: e?.code,
      type: e?.type,
    });
    throw error;
  }
};

export const getSavedMovies = async (): Promise<MovieDetails[]> => {
  try {
    const result = await database.listDocuments(
      DATABASE_ID,
      SAVED_COLLECTION_ID,
    );

    const movies = await Promise.all(
      result.documents.map(async (doc) => {
        const response = await fetch(
          `https://api.themoviedb.org/3/movie/${doc.movie_id}?api_key=${process.env.EXPO_PUBLIC_MOVIE_API_KEY}`,
        );

        if (!response.ok) {
          throw new Error("Failed to fetch movie details");
        }

        return response.json();
      }),
    );

    return movies;
  } catch (error) {
    console.error("Error fetching saved movies:", error);
    throw error;
  }
};

export const isMovieSaved = async (movieId: number): Promise<boolean> => {
  try {
    const result = await database.listDocuments(
      DATABASE_ID,
      SAVED_COLLECTION_ID,
      [Query.equal("movie_id", movieId), Query.limit(1)],
    );

    return result.documents.length > 0;
  } catch (error) {
    console.error("Error checking saved movie:", error);
    throw error;
  }
};

export const removeSavedMovie = async (movieId: number): Promise<void> => {
  try {
    const result = await database.listDocuments(
      DATABASE_ID,
      SAVED_COLLECTION_ID,
      [Query.equal("movie_id", movieId), Query.limit(1)],
    );

    if (result.documents.length > 0) {
      await database.deleteDocument(
        DATABASE_ID,
        SAVED_COLLECTION_ID,
        result.documents[0].$id,
      );
    }
  } catch (error) {
    console.error("Error removing saved movie:", error);
    throw error;
  }
};

export const updateSearchCount = async (query: string, movies: Movie[]) => {
  if (
    !query.trim() ||
    !Array.isArray(movies) ||
    movies.length === 0 ||
    !movies[0]
  ) {
    return;
  }

  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.equal("searchTerm", query),
    ]);

    if (result.documents.length > 0) {
      const existingMovie = result.documents[0];
      await database.updateDocument(
        DATABASE_ID,
        COLLECTION_ID,
        existingMovie.$id,
        {
          count: Number(existingMovie.count) + 1,
        },
      );
    } else {
      await database.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
        searchTerm: query,
        count: 1,
        movie_id: movies[0].id,
        title: movies[0].title,
        poster_url: movies[0].poster_path
          ? `https://image.tmdb.org/t/p/w500${movies[0].poster_path}`
          : "",
      });
    }
  } catch (error) {
    console.error("Error updating search count:", error);
  }
};

export const getTrendingMovies = async (): Promise<TrendingMovie[]> => {
  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.limit(5),
      Query.orderDesc("count"),
    ]);

    return result.documents as unknown as TrendingMovie[];
  } catch (error) {
    console.error("Error fetching trending movies:", error);
    return [];
  }
};

export const getRecentSearches = async () => {
  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.orderDesc("$updatedAt"),
      Query.limit(20),
    ]);

    return result.documents;
  } catch (error) {
    console.error("Error fetching recent searches:", error);
    return [];
  }
};

export const clearSearchHistory = async () => {
  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.limit(100),
    ]);

    await Promise.all(
      result.documents.map((doc) =>
        database.deleteDocument(DATABASE_ID, COLLECTION_ID, doc.$id),
      ),
    );
  } catch (error) {
    console.error("Error clearing search history:", error);
    throw error;
  }
};

export const clearSelectedSearches = async (
  searchIds: string[],
): Promise<void> => {
  try {
    if (!searchIds || searchIds.length === 0) return;

    await Promise.all(
      searchIds.map((id) =>
        database.deleteDocument(DATABASE_ID, COLLECTION_ID, id),
      ),
    );

    console.log("Selected searches deleted successfully.");
  } catch (error) {
    console.error("Error deleting selected searches:", error);
    throw error;
  }
};
