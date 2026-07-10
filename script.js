// =========================
// OpenWeather API Key
// =========================

const apiKey = "5bc020984f68e3820a634836322de241";

// =========================
// HTML Elements
// =========================

const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const temp = document.getElementById("temp");
const cityName = document.getElementById("cityName");
const weatherType = document.getElementById("weatherType");
const weatherIcon = document.getElementById("weatherIcon");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const visibility = document.getElementById("visibility");
const clouds = document.getElementById("clouds");
const pressure = document.getElementById("pressure");

const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const loading = document.getElementById("loading");
const error = document.getElementById("error");

// =========================
// Search Weather
// =========================

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if(city===""){
        alert("Please enter city name");
        return;
    }

    getWeather(city);

});

// Enter key search

cityInput.addEventListener("keyup",(e)=>{

    if(e.key==="Enter"){

        searchBtn.click();

    }

});

// =========================
// Get Weather
// =========================

async function getWeather(city){

    loading.style.display="block";
    error.style.display="none";

    try{

        const response = await fetch(

`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`

        );

        if(!response.ok){

            throw new Error("City not found");

        }

        const data = await response.json();

        displayWeather(data);
        getForecast(city);

    }

    catch(err){

        error.style.display="block";

    }

    finally{

        loading.style.display="none";

    }

}

// =========================
// Display Weather
// =========================

function displayWeather(data){

    temp.innerHTML = Math.round(data.main.temp)+"°C";

    cityName.innerHTML = data.name+", "+data.sys.country;

    weatherType.innerHTML = data.weather[0].description;

    feelsLike.innerHTML =
    Math.round(data.main.feels_like)+"°C";

    humidity.innerHTML =
    data.main.humidity+" %";

    wind.innerHTML =
    data.wind.speed+" m/s";

    visibility.innerHTML =
    data.visibility/1000+" km";

    clouds.innerHTML =
    data.clouds.all+" %";

    pressure.innerHTML =
    data.main.pressure+" hPa";

    weatherIcon.src =
`https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

    sunrise.innerHTML =
    convertTime(data.sys.sunrise);

    sunset.innerHTML =
    convertTime(data.sys.sunset);
    changeBackground(data.weather[0].main);

}
// =========================
// 5-Day Forecast
// =========================

async function getForecast(city){

    try{

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
        );

        const data = await response.json();

        const forecast = document.getElementById("forecast");

        forecast.innerHTML = "";

        // Every 8th record ≈ 24 hours
        for(let i=0; i<data.list.length; i+=8){

            const day = data.list[i];

            const date = new Date(day.dt_txt);

            const weekday = date.toLocaleDateString("en-US",{
                weekday:"short"
            });

            forecast.innerHTML += `
                <div class="forecast-card">

                    <h3>${weekday}</h3>

                    <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">

                    <h2>${Math.round(day.main.temp)}°C</h2>

                    <p>${day.weather[0].main}</p>

                </div>
            `;

        }

    }

    catch(err){

        console.log(err);

    }

}

// =========================
// Convert Unix Time
// =========================

function convertTime(time){

    const date = new Date(time*1000);

    return date.toLocaleTimeString([],{

        hour:"2-digit",

        minute:"2-digit"

    });

}

// =========================
// Current Location
// =========================

locationBtn.addEventListener("click",()=>{

    navigator.geolocation.getCurrentPosition(async(position)=>{

        const lat = position.coords.latitude;

        const lon = position.coords.longitude;

        loading.style.display="block";

        const response = await fetch(

`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`

        );

        const data = await response.json();

        displayWeather(data);
        saveSearch(city); 
        getForecast(data.name);

        loading.style.display="none";

    });

});

// =========================
// Dark Mode
// =========================

const themeBtn = document.getElementById("themeBtn");
const themeIcon = themeBtn.querySelector("i");

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){
        themeIcon.className="fa-solid fa-sun";
    }else{
        themeIcon.className="fa-solid fa-moon";
    }

});
function changeBackground(weather){

    weather = weather.toLowerCase();

    if(weather.includes("clear")){

        document.body.style.background =
        "linear-gradient(135deg,#56ccf2,#2f80ed)";

    }

    else if(weather.includes("cloud")){

        document.body.style.background =
        "linear-gradient(135deg,#757f9a,#d7dde8)";

    }

    else if(weather.includes("rain")){

        document.body.style.background =
        "linear-gradient(135deg,#314755,#26a0da)";

    }

    else if(weather.includes("snow")){

        document.body.style.background =
        "linear-gradient(135deg,#e6dada,#274046)";

    }

    else if(weather.includes("thunder")){

        document.body.style.background =
        "linear-gradient(135deg,#232526,#414345)";

    }

    else{

        document.body.style.background =
        "linear-gradient(135deg,#4facfe,#00f2fe)";

    }

}
// =========================
// Default Weather
// =========================

getWeather("Pune");

function saveSearch(city){

    let cities =
        JSON.parse(localStorage.getItem("cities")) || [];

    if(!cities.includes(city)){

        cities.unshift(city);

        if(cities.length>5){

            cities.pop();

        }

        localStorage.setItem("cities",
        JSON.stringify(cities));

    }

}
cityInput.focus();