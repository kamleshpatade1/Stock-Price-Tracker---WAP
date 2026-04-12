const API_KEY = "8cbc10cb334049e6857dbfa363c1d670";

const input = document.getElementById("stockInput");
const searchBtn = document.getElementById("searchBtn");
const result = document.getElementById("result");
const sortPriceBtn = document.getElementById("sortPriceBtn");
const sortNameBtn = document.getElementById("sortNameBtn");
const gainersBtn = document.getElementById("gainersBtn");
const losersBtn = document.getElementById("losersBtn");
const favBtn = document.getElementById("favBtn");
const toggleMode = document.getElementById("toggleMode");

let stocks = [];

function getFavorites() {
    return JSON.parse(localStorage.getItem("favorites")) || [];
}

function setFavorites(favorites) {
    localStorage.setItem("favorites", JSON.stringify(favorites));
}

function showMessage(text) {
    result.innerHTML = `<div class="message">${text}</div>`;
}

function renderStocks(stockArray, isFavoritesView = false) {
    if (stockArray.length === 0) {
        showMessage("No stocks to display");
        return;
    }

    result.innerHTML = stockArray.map(function (stock) {
        const favorites = getFavorites();
        const isFav = favorites.includes(stock.symbol);

        return `
            <div class="stock-card">
                <h2>${stock.name || "Stock Info"}</h2>
                <p><strong>Symbol:</strong> ${stock.symbol || "-"}</p>
                <p><strong>Price:</strong> ${stock.close || "-"}</p>
                <p><strong>Open:</strong> ${stock.open || "-"}</p>
                <p><strong>High:</strong> ${stock.high || "-"}</p>
                <p><strong>Low:</strong> ${stock.low || "-"}</p>
                <p><strong>Change:</strong> ${stock.change || "-"}</p>
                <p><strong>% Change:</strong> ${stock.percent_change || "-"}</p>
                <div class="card-buttons">
                    <button class="fav-btn" onclick="toggleFavorite('${stock.symbol}')">
                        ${isFav ? "💔 Remove" : "❤️ Favorite"}
                    </button>
                    ${isFavoritesView ? `<button class="remove-btn" onclick="removeFromFavorites('${stock.symbol}')">Delete</button>` : ""}
                </div>
            </div>
        `;
    }).join("");
}

async function fetchStock() {
    const symbol = input.value.trim().toUpperCase();

    if (symbol === "") {
        showMessage("Please enter a stock symbol");
        return;
    }

    showMessage("Loading...");

    const url = `https://api.twelvedata.com/quote?symbol=${symbol}&apikey=${API_KEY}`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        if (!data.symbol || data.status === "error") {
            showMessage("Invalid symbol");
            return;
        }

        const alreadyExists = stocks.some(function (stock) {
            return stock.symbol === data.symbol;
        });

        if (!alreadyExists) {
            stocks.push(data);
        }

        renderStocks(stocks);
        input.value = "";
    } catch (error) {
        showMessage("Error fetching data");
    }
}

function toggleFavorite(symbol) {
    let favorites = getFavorites();
    const stock = stocks.find(function (item) {
        return item.symbol === symbol;
    });

    if (!stock) return;

    if (favorites.includes(symbol)) {
        favorites = favorites.filter(function (item) {
            return item !== symbol;
        });
    } else {
        favorites.push(symbol);
    }

    setFavorites(favorites);
    renderStocks(stocks);
}

function removeFromFavorites(symbol) {
    let favorites = getFavorites().filter(function (item) {
        return item !== symbol;
    });

    setFavorites(favorites);
    showFavorites();
}

function showFavorites() {
    const favorites = getFavorites();

    const favoriteStocks = stocks.filter(function (stock) {
        return favorites.includes(stock.symbol);
    });

    renderStocks(favoriteStocks, true);
}

searchBtn.addEventListener("click", fetchStock);

input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        fetchStock();
    }
});

sortPriceBtn.addEventListener("click", function () {
    const sortedStocks = [...stocks].sort(function (a, b) {
        return parseFloat(b.close) - parseFloat(a.close);
    });
    renderStocks(sortedStocks);
});

sortNameBtn.addEventListener("click", function () {
    const sortedStocks = [...stocks].sort(function (a, b) {
        return a.name.localeCompare(b.name);
    });
    renderStocks(sortedStocks);
});

gainersBtn.addEventListener("click", function () {
    const gainers = stocks.filter(function (stock) {
        return parseFloat(stock.change) > 0;
    });
    renderStocks(gainers);
});

losersBtn.addEventListener("click", function () {
    const losers = stocks.filter(function (stock) {
        return parseFloat(stock.change) < 0;
    });
    renderStocks(losers);
});

favBtn.addEventListener("click", function () {
    showFavorites();
});

toggleMode.addEventListener("click", function () {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        toggleMode.textContent = "☀️ Light Mode";
    } else {
        toggleMode.textContent = "🌙 Dark Mode";
    }
});
