const API_KEY = "8cbc10cb334049e6857dbfa363c1d670";

const input = document.getElementById("stockInput");
const btn = document.getElementById("searchBtn");
const result = document.getElementById("result");

btn.addEventListener("click", async function () {
    const symbol = input.value.trim();

    if (symbol == "") {
        result.innerHTML = "Please enter a stock symbol";
        return;
    }

    result.innerHTML = "Loading...";

    const url = "https://api.twelvedata.com/quote?symbol=" + symbol + "&apikey=" + API_KEY;

    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.status == "error") {
            result.innerHTML = "Invalid symbol";
            return;
        }

        result.innerHTML = `
            <div class="stock-card">
                <h2>Stock Info</h2>
                <p><strong>Symbol:</strong> ${data.symbol}</p>
                <p><strong>Name:</strong> ${data.name}</p>
                <p><strong>Price:</strong> ${data.close}</p>
                <p><strong>Open:</strong> ${data.open}</p>
                <p><strong>High:</strong> ${data.high}</p>
                <p><strong>Low:</strong> ${data.low}</p>
            </div>
        `;
    } catch (error) {
        result.innerHTML = "Error fetching data";
    }
});
