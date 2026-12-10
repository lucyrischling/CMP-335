function getLocation(){
    if (navigator.geolocation) {
        document.getElementById("coordinates").innerHTML = "Finding your location...";
        navigator.geolocation.getCurrentPosition(showPosition, showError);
    } else {
        document.getElementById("coordinates").innerHTML = "Geolocation is not supported by this browser.";
    }
}

/// runs if the user blocks location or it can't be found
function showError(error) {
    let message = "Could not get your location.";
    if (error.code === error.PERMISSION_DENIED) {
        message = "Location permission was denied. Allow it in the browser and try again.";
    } else if (error.code === error.POSITION_UNAVAILABLE) {
        message = "Your location is not available right now.";
    } else if (error.code === error.TIMEOUT) {
        message = "Getting your location took too long. Try again.";
    }
    document.getElementById("coordinates").innerHTML = message;
}

function showPosition(position) {
    var lat = position.coords.latitude;
    var long = position.coords.longitude;
    document.getElementById("coordinates").innerHTML = "Latitude: " + lat + "<br>Longitude: " + long;
}