const axios = require('axios');
const captainModel = require('../models/captain.model');

module.exports.getAddressCoordinate = async (address) => {
    const apiKey = process.env.GOOGLE_MAPS_API;
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;

    try {
        const response = await axios.get(url);
        if (response.data.status === 'OK') {
            const location = response.data.results[0].geometry.location;
            return {
                ltd: location.lat,
                lng: location.lng
            };
        } else {
            // Mock data for development
            console.warn('Google Maps API failed, using mock data for coordinates');
            return {
                ltd: 28.6139,
                lng: 77.2090
            };
        }
    } catch (error) {
        // console.error(error);
        // Fallback to mock data on error
        console.warn('Google Maps API request failed, using mock data for coordinates');
        return {
            ltd: 28.6139,
            lng: 77.2090
        };
    }
}

module.exports.getDistanceTime = async (origin, destination) => {
    if (!origin || !destination) {
        throw new Error('Origin and destination are required');
    }

    const apiKey = process.env.GOOGLE_MAPS_API;

    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&key=${apiKey}`;

    try {


        const response = await axios.get(url);
        if (response.data.status === 'OK') {

            if (response.data.rows[0].elements[0].status === 'ZERO_RESULTS') {
                throw new Error('No routes found');
            }

            return response.data.rows[0].elements[0];
        } else {
            // Mock data for development
            console.warn('Google Maps API failed, using mock data for distance/time');
            return {
                distance: {
                    text: "5 km",
                    value: 5000
                },
                duration: {
                    text: "20 mins",
                    value: 1200
                }
            };
        }

    } catch (err) {
        // console.error(err);
        // Fallback to mock data on error
        console.warn('Google Maps API request failed, using mock data for distance/time');
        return {
            distance: {
                text: "5 km",
                value: 5000
            },
            duration: {
                text: "20 mins",
                value: 1200
            }
        };
    }
}

module.exports.getAutoCompleteSuggestions = async (input) => {
    if (!input) {
        throw new Error('query is required');
    }

    const apiKey = process.env.GOOGLE_MAPS_API;
    const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(input)}&key=${apiKey}`;

    try {
        const response = await axios.get(url);
        if (response.data.status === 'OK') {
            return response.data.predictions.map(prediction => prediction.description).filter(value => value);
        } else {
            // Mock data for development
            console.warn('Google Maps API failed, using mock data for suggestions');
            return [
                "Kapasehera, New Delhi, Delhi, India",
                "Samalkha, New Delhi, Delhi, India",
                "Raja Garden, New Delhi, Delhi, India",
                "Saket, New Delhi, Delhi, India"
            ];
        }
    } catch (err) {
        // console.error(err);
        // Fallback to mock data on error
        console.warn('Google Maps API request failed, using mock data for suggestions');
        return [
            "Kapasehera, New Delhi, Delhi, India",
            "Samalkha, New Delhi, Delhi, India",
            "Raja Garden, New Delhi, Delhi, India",
            "Saket, New Delhi, Delhi, India"
        ];
    }
}

module.exports.getCaptainsInTheRadius = async (ltd, lng, radius) => {

    // radius in km


    const captains = await captainModel.find({
        location: {
            $geoWithin: {
                $centerSphere: [[ltd, lng], radius / 6371]
            }
        }
    });

    return captains;


}