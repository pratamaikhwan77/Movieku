
import './style.css';

// Konfigurasi TMDB API
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_URL = 'https://image.tmdb.org/t/p/w500';

// Mengambil elemen HTML
const movieList = document.getElementById('movieList');
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');
const statusText = document.getElementById('status');

const listSection = document.getElementById('listSection');
const detailSection = document.getElementById('detailSection');
const detailContent = document.getElementById('detailContent');
const backButton = document.getElementById('backButton');

// Fungsi Loading Spinner
function showLoading(element, message = 'Memuat data...') {
    element.innerHTML = `
        <div class="loading-container">
            <div class="spinner"></div>
            <span>${message}</span>
        </div>
    `;
}

// Mengambil daftar film dari API
async function getMovies(keyword = '') {
    movieList.innerHTML = '';
    showLoading(statusText, 'Memuat film...');

    document.getElementById('sectionTitle').textContent =
        keyword ? 'Hasil Pencarian' : 'Film Populer';

    try {
        if (!API_KEY) {
            throw new Error('API Token belum ditemukan. Periksa file .env');
        }

        const endpoint = keyword
            ? `/search/movie?query=${encodeURIComponent(keyword)}&language=id-ID`
            : '/movie/popular?language=id-ID&page=1';

        const response = await fetch(BASE_URL + endpoint, {
            headers: {
                Authorization: `Bearer ${API_KEY}`,
                accept: 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error('Gagal mengambil data. Periksa API Token.');
        }

        const result = await response.json();

        if (!result.results || result.results.length === 0) {
            statusText.textContent = 'Film tidak ditemukan.';
            return;
        }

        statusText.textContent =
            `${result.results.length} film ditemukan`;

        result.results.forEach(movie => {
            const card = document.createElement('div');
            card.className = 'movie-card';

            const image = document.createElement('img');

            image.src = movie.poster_path
                ? IMAGE_URL + movie.poster_path
                : 'https://placehold.co/300x450?text=No+Poster';

            image.alt = movie.title;
            image.loading = 'lazy';

            const title = document.createElement('h3');
            title.textContent = movie.title;

            const rating = document.createElement('p');
            rating.textContent =
                `Rating: ${movie.vote_average?.toFixed(1) ?? '-'}`;

            card.append(image, title, rating);

            card.addEventListener('click', () => {
                getMovieDetail(movie.id);
            });

            movieList.appendChild(card);
        });

    } catch (error) {
        statusText.textContent = error.message;
    }
}

// Fitur pencarian film
searchButton.addEventListener('click', () => {
    getMovies(searchInput.value.trim());
});

searchInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        getMovies(searchInput.value.trim());
    }
});

// Mengambil detail film
async function getMovieDetail(id) {
    listSection.hidden = true;
    detailSection.hidden = false;

    showLoading(detailContent, 'Memuat detail film...');

    try {
        const response = await fetch(
            `${BASE_URL}/movie/${id}?language=id-ID`,
            {
                headers: {
                    Authorization: `Bearer ${API_KEY}`,
                    accept: 'application/json'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Gagal mengambil detail film.');
        }

        const result = await response.json();

        detailContent.replaceChildren();

        const title = document.createElement('h2');
        title.textContent = result.title;

        const poster = document.createElement('img');

        poster.src = result.poster_path
            ? IMAGE_URL + result.poster_path
            : 'https://placehold.co/300x450?text=No+Poster';

        poster.alt = result.title;
        poster.className = 'detail-poster';

        const details = [
            ['Judul asli', result.original_title],
            ['Tanggal rilis', result.release_date],
            ['Durasi', result.runtime ? result.runtime + ' menit' : '-'],
            ['Rating', result.vote_average?.toFixed(1)],
            ['Genre', result.genres.map(g => g.name).join(', ')],
            ['Sinopsis', result.overview || 'Sinopsis belum tersedia.']
        ];

        const info = document.createElement('div');

        details.forEach(([label, value]) => {
            const paragraph = document.createElement('p');
            paragraph.textContent = `${label}: ${value || '-'}`;
            info.appendChild(paragraph);
        });

        detailContent.append(title, poster, info);

    } catch (error) {
        detailContent.textContent = error.message;
    }
}

// Tombol kembali
backButton.addEventListener('click', () => {
    detailSection.hidden = true;
    listSection.hidden = false;
});

// Menampilkan film saat website dibuka
getMovies();
