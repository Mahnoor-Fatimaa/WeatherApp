const apiKey = "b53f36d8f9bb42d434dc61361d9f436a"; 


const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const currentDetails = document.getElementById("currentDetails");
const forecastCards = document.getElementById("forecastCards");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");


let isCelsius = true;
const toggleBtn = document.createElement("button");
toggleBtn.textContent = "Switch to F";
toggleBtn.style.marginTop = "10px";
document.getElementById("currentWeather").appendChild(toggleBtn);


let searchHistory = JSON.parse(localStorage.getItem("weatherHistory")) || [];
displaySearchHistory();


searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city === "") {
    alert("Please enter a city name!");
    return;
  }
  fetchWeather(city);
});

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem("weatherHistory");
  searchHistory = [];
  displaySearchHistory();
});

toggleBtn.addEventListener("click", () => {
  isCelsius = !isCelsius;
  toggleBtn.textContent = isCelsius ? "Switch to F" : "Switch to C";
  const city = currentDetails.querySelector("h3")?.textContent;
  if (city) fetchWeather(city);
});

async function fetchWeather(city) {
  try {
    const units = isCelsius ? "metric" : "imperial";
    const tempSymbol = isCelsius ? "°C" : "°F";
    const speedUnit = isCelsius ? "m/s" : "mph";

   
    const currentURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${units}`;
    const currentResponse = await fetch(currentURL);
    if (!currentResponse.ok) throw new Error("City not found!");
    const currentData = await currentResponse.json();

    displayCurrentWeather(currentData, tempSymbol, speedUnit);

    
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${units}`;
    const forecastResponse = await fetch(forecastURL);
    const forecastData = await forecastResponse.json();

    displayForecast(forecastData, tempSymbol);

    saveToHistory(city);
  } catch (error) {
    alert(error.message);
  }
}

function displayCurrentWeather(data, tempSymbol = "°C", speedUnit = "m/s") {
  const { name, main, wind, weather } = data;
  const icon = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;

  currentDetails.innerHTML = `
    <h3>${name}</h3>
    <img src="${icon}" alt="Weather Icon">
    <p><i class="fa-solid fa-temperature-half"></i> Temperature: ${main.temp} ${tempSymbol}</p>
    <p><i class="fa-solid fa-droplet"></i> Humidity: ${main.humidity}%</p>
    <p><i class="fa-solid fa-wind"></i> Wind Speed: ${wind.speed} ${speedUnit}</p>
    <p>Condition: ${weather[0].description}</p>
  `;
}


function displayForecast(data, tempSymbol = "°C") {
  forecastCards.innerHTML = "";
  const forecastList = data.list.filter((item) => item.dt_txt.includes("12:00:00"));

  forecastList.forEach((day) => {
    const date = new Date(day.dt_txt).toLocaleDateString();
    const icon = `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;
    const condition = day.weather[0].main.toLowerCase();

   
    const card = document.createElement("div");
    card.classList.add("forecast-card");

    if (condition.includes("sun") || condition.includes("clear")) {
      card.classList.add("clear"); 
    } else if (condition.includes("cloud")) {
      card.classList.add("cloudy"); 
    } else if (condition.includes("rain")) {
      card.classList.add("rainy"); 
    } else if (condition.includes("snow")) {
      card.classList.add("snow"); 
    } else {
      card.classList.add("sunny"); 
    }

    
    card.innerHTML = `
      <h4>${date}</h4>
      <img src="${icon}" alt="Weather Icon">
      <p>${day.weather[0].main}</p>
      <p><i class="fa-solid fa-temperature-half"></i> ${day.main.temp} ${tempSymbol}</p>
      <p><i class="fa-solid fa-droplet"></i> ${day.main.humidity}%</p>
    `;
    forecastCards.appendChild(card);
  });
}


function saveToHistory(city) {
  if (!searchHistory.includes(city)) {
    searchHistory.push(city);
    localStorage.setItem("weatherHistory", JSON.stringify(searchHistory));
    displaySearchHistory();
  }
}


function displaySearchHistory() {
  historyList.innerHTML = "";
  if (searchHistory.length === 0) {
    historyList.innerHTML = `<p class="no-history">No searches yet. Start by entering a city</p>`;
    return;
  }
  searchHistory.forEach((city) => {
    const li = document.createElement("li");
    li.textContent = city;
    li.addEventListener("click", () => fetchWeather(city));
    historyList.appendChild(li);
  });
}






