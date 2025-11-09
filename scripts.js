document.addEventListener("DOMContentLoaded", function () {

    const API_KEY = "your_api_key_here";
    const baseUrl = "https://api.themoviedb.org/3";

    const genresSelect = document.getElementById("genres");
    const playBtn = document.getElementById("playBtn");
    const nextBtn = document.getElementById("likeBtn");

    const moviePoster = document.getElementById("moviePoster");
    const movieText = document.getElementById("movieText");

    const nextButtonsDiv = document.getElementById("likeOrDislikeBtns");

    let currentGenreId = null;
    let movieList = [];
    let currentIndex = 0;

    function getGenres() {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", baseUrl + "/genre/movie/list?api_key=" + API_KEY);
        xhr.onload = function () {
            if (xhr.status === 200) {
                const response = JSON.parse(xhr.responseText);
                populateGenreDropdown(response.genres);
            } else {
                alert("Error fetching genres");
            }
        };
        xhr.send();
    }

    function populateGenreDropdown(genres) {
        genres.forEach(genre => {
            const option = document.createElement("option");
            option.value = genre.id;
            option.textContent = genre.name;
            genresSelect.appendChild(option);
        });
    }

    function fetchMoviesByGenre(genreId) {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", baseUrl + "/discover/movie?api_key=" + API_KEY + "&with_genres=" + genreId);
        xhr.onload = function () {
            if (xhr.status === 200) {
                const response = JSON.parse(xhr.responseText);
                movieList = response.results;
                currentIndex = 0;
                displayMovie();
                nextButtonsDiv.hidden = false;
            } else {
                alert("Error fetching movies");
            }
        };
        xhr.send();
    }

    function displayMovie() {
        if (!movieList.length) return;

        const xhr = new XMLHttpRequest();
        const url = `https://api.themoviedb.org/3/movie/${movieList[currentIndex].id}?api_key=${API_KEY}&append_to_response=credits`;

        xhr.open("GET", url);
        xhr.onload = function () {
            if (xhr.status === 200) {
                const movieDetails = JSON.parse(xhr.responseText);

                const posterUrl = movieDetails.poster_path
                    ? `https://image.tmdb.org/t/p/w300${movieDetails.poster_path}`
                    : "";

                moviePoster.innerHTML = posterUrl
                    ? `<img src="${posterUrl}" width="300">`
                    : `<p>No poster available</p>`;

                movieText.innerHTML = `
                    <h2>${movieDetails.title}</h2>
                    <p><strong>Release:</strong> ${movieDetails.release_date}</p>
                    <p><strong>Rating:</strong> ⭐ ${movieDetails.vote_average}</p>
                    <p>${movieDetails.overview}</p>
                `;
            } else {
                movieText.textContent = "Error loading movie details";
            }
        };

        xhr.send();
    }

    playBtn.addEventListener("click", function () {
        currentGenreId = genresSelect.value;
        fetchMoviesByGenre(currentGenreId);
    });

    nextBtn.addEventListener("click", function () {
        currentIndex++;
        if (currentIndex >= movieList.length) {
            currentIndex = 0;
        }
        displayMovie();
    });

    // ✅ Initial load after DOM ready
    getGenres();

});

