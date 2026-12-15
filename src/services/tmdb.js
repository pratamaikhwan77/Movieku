const TOKEN = import.meta.env.VITE_TMDB_API_KEY;

const BASE_URL = "https://api.themoviedb.org/3";

export async function getPopularMovies() {
    const response = await fetch(
        `${BASE_URL}/movie/popular?language=id-ID&page=1`,
        {
            headers: {
                Authorization: `Bearer ${TOKEN}`,
                accept: "application/json",
            },
        }
    );

    if (!response.ok) {
        throw new Error("Gagal mengambil data film TMDB");
    }

    return response.json();
}