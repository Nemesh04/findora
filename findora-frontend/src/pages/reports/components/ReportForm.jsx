
import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
    MapPin,
    Navigation,
    Search,
    Loader2,
    Crosshair
} from "lucide-react";

import ReportImageUpload from "./ReportImageUpload";
import "./ReportForm.css";

const initialForm = {
    report_type: "LOST",
    title: "",
    description: "",
    category: "",
    item_date: "",
    location: "",
    city: "",
    state: "",
    latitude: "",
    longitude: ""
};

const DEFAULT_CENTER = [22.9734, 78.6569];

const ReportForm = ({
    categories = [],
    initialData,
    onSubmit,
    submitting,
    submitLabel = "Submit Report"
}) => {
    const [form, setForm] = useState(initialForm);
    const [files, setFiles] = useState([]);

    const [searchQuery, setSearchQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [locating, setLocating] = useState(false);

    const [locationMessage, setLocationMessage] = useState("");
    const [locationError, setLocationError] = useState("");

    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const requestIdRef = useRef(0);

    // =========================================
    // UPDATE FORM FIELDS
    // =========================================

    const updateFormFields = (fields) => {
        setForm((previous) => ({
            ...previous,
            ...fields
        }));
    };

    const updateField = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // =========================================
    // REVERSE GEOCODING
    // Coordinates -> Address
    // =========================================

    const reverseGeocode = async (latitude, longitude) => {
    const currentRequest = ++requestIdRef.current;

    // Limit coordinates to 8 decimal places
    const formattedLatitude = Number(latitude).toFixed(8);
    const formattedLongitude = Number(longitude).toFixed(8);

    updateFormFields({
        latitude: formattedLatitude,
        longitude: formattedLongitude
    });

    setLocationError("");
    setLocationMessage("Finding address...");

    try {
        const params = new URLSearchParams({
            format: "jsonv2",
            lat: formattedLatitude,
            lon: formattedLongitude,
            zoom: "18",
            addressdetails: "1"
        });

        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?${params.toString()}`
        );

        if (!response.ok) {
            throw new Error("Address lookup failed.");
        }

        const data = await response.json();

        if (currentRequest !== requestIdRef.current) return;

        const address = data.address || {};

        const city =
            address.city ||
            address.town ||
            address.village ||
            address.municipality ||
            address.county ||
            "";

        const state = address.state || "";

        const location =
            address.neighbourhood ||
            address.suburb ||
            address.road ||
            address.hamlet ||
            address.residential ||
            data.name ||
            "";

        updateFormFields({
            latitude: formattedLatitude,
            longitude: formattedLongitude,
            location,
            city,
            state
        });

        setLocationMessage(
            location || city
                ? "Location selected successfully."
                : "Coordinates selected. Please enter the address manually."
        );

    } catch (error) {
        if (currentRequest !== requestIdRef.current) return;

        setLocationMessage("");
        setLocationError(
            "Coordinates saved, but address could not be found. Please enter it manually."
        );
    }
};

    // =========================================
    // SELECT MAP LOCATION
    // =========================================

    const selectMapLocation = (latitude, longitude) => {
        if (markerRef.current) {
            markerRef.current.setLatLng([
                latitude,
                longitude
            ]);
        }

        if (mapRef.current) {
            mapRef.current.panTo([
                latitude,
                longitude
            ]);
        }

        reverseGeocode(latitude, longitude);
    };

    // =========================================
    // INITIALIZE LEAFLET MAP
    // =========================================

    useEffect(() => {
        if (!mapContainerRef.current || mapRef.current) {
            return;
        }

        const map = L.map(mapContainerRef.current, {
            center: DEFAULT_CENTER,
            zoom: 5,
            scrollWheelZoom: true
        });

        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
                maxZoom: 19
            }
        ).addTo(map);

        const markerIcon = L.divIcon({
            className: "findora-map-marker-wrapper",
            html: '<div class="findora-map-marker"><span></span></div>',
            iconSize: [28, 28],
            iconAnchor: [14, 28]
        });

        const initialLatitude = Number(initialData?.latitude);
        const initialLongitude = Number(initialData?.longitude);

        const hasInitialCoordinates =
            initialData?.latitude !== undefined &&
            initialData?.latitude !== null &&
            initialData?.latitude !== "" &&
            initialData?.longitude !== undefined &&
            initialData?.longitude !== null &&
            initialData?.longitude !== "" &&
            Number.isFinite(initialLatitude) &&
            Number.isFinite(initialLongitude);

        const initialPosition = hasInitialCoordinates
            ? [initialLatitude, initialLongitude]
            : DEFAULT_CENTER;

        if (hasInitialCoordinates) {
            map.setView(initialPosition, 15);
        }

        const marker = L.marker(initialPosition, {
            draggable: true,
            icon: markerIcon
        }).addTo(map);

        mapRef.current = map;
        markerRef.current = marker;

        // Marker drag event
        marker.on("dragend", () => {
            const position = marker.getLatLng();

            selectMapLocation(
                position.lat,
                position.lng
            );
        });

        // Map click event
        map.on("click", (event) => {
            selectMapLocation(
                event.latlng.lat,
                event.latlng.lng
            );
        });

        setTimeout(() => {
            map.invalidateSize();
        }, 250);

        return () => {
            requestIdRef.current += 1;

            map.remove();

            mapRef.current = null;
            markerRef.current = null;
        };

        // Map initializes once. Existing report coordinates are handled below.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // =========================================
    // INITIAL DATA / EDIT REPORT
    // =========================================

    useEffect(() => {
        if (!initialData) return;

        const updatedForm = {
            ...initialForm,
            ...initialData,
            category: initialData.category || ""
        };

        setForm(updatedForm);

        const latitude = Number(updatedForm.latitude);
        const longitude = Number(updatedForm.longitude);

        const hasCoordinates =
            updatedForm.latitude !== "" &&
            updatedForm.longitude !== "" &&
            Number.isFinite(latitude) &&
            Number.isFinite(longitude);

        if (
            hasCoordinates &&
            mapRef.current &&
            markerRef.current
        ) {
            const position = [latitude, longitude];

            markerRef.current.setLatLng(position);
            mapRef.current.setView(position, 15);
        }
    }, [initialData]);

    // =========================================
    // CURRENT GPS LOCATION
    // =========================================

    const handleCurrentLocation = () => {
        setLocationError("");
        setLocationMessage("");

        if (!navigator.geolocation) {
            setLocationError(
                "Geolocation is not supported by your browser."
            );
            return;
        }

        setLocating(true);
        setLocationMessage("Getting your current location...");

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;

                if (mapRef.current) {
                    mapRef.current.setView(
                        [latitude, longitude],
                        16
                    );
                }

                selectMapLocation(latitude, longitude);

                setLocating(false);
            },
            (error) => {
                setLocating(false);
                setLocationMessage("");

                const messages = {
                    1: "Location permission denied. Please allow location access in your browser.",
                    2: "Your current location is unavailable. Please try again.",
                    3: "Location request timed out. Please try again."
                };

                setLocationError(
                    messages[error.code] ||
                    "Unable to get your current location."
                );
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    };

    // =========================================
    // SEARCH LOCATION
    // OpenStreetMap Nominatim
    // =========================================

    const handleLocationSearch = async () => {
        if (!searchQuery.trim()) return;

        setSearching(true);
        setLocationError("");
        setLocationMessage("Searching location...");

        try {
            const params = new URLSearchParams({
                format: "jsonv2",
                q: searchQuery.trim(),
                limit: "1",
                addressdetails: "1"
            });

            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?${params.toString()}`
            );

            if (!response.ok) {
                throw new Error("Location search failed.");
            }

            const results = await response.json();

            if (!results.length) {
                setLocationMessage("");
                setLocationError(
                    "No location found. Try another search."
                );
                return;
            }

            const result = results[0];

            const latitude = Number(result.lat);
            const longitude = Number(result.lon);

            if (
                !Number.isFinite(latitude) ||
                !Number.isFinite(longitude)
            ) {
                throw new Error("Invalid coordinates.");
            }

            if (mapRef.current) {
                mapRef.current.setView(
                    [latitude, longitude],
                    16
                );
            }

            selectMapLocation(latitude, longitude);
        } catch (error) {
            setLocationMessage("");
            setLocationError(
                "Unable to search this location. Please try again."
            );
        } finally {
            setSearching(false);
        }
    };

    // =========================================
    // FORM SUBMIT
    // =========================================

   const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.category) return;

    const payload = {
        ...form,

        latitude:
            form.latitude !== ""
                ? Number(form.latitude).toFixed(8)
                : "",

        longitude:
            form.longitude !== ""
                ? Number(form.longitude).toFixed(8)
                : ""
    };

    onSubmit(payload, files);
};

    // =========================================
    // RENDER
    // =========================================

    return (
        <form
            className="report-form glass-card"
            onSubmit={handleSubmit}
        >
            {/* BASIC INFORMATION */}

            <div className="report-form-section">
                <h3>Basic Information</h3>

                <div className="report-form-grid">

                    <div className="report-form-field">
                        <label>Report Type *</label>

                        <select
                            name="report_type"
                            value={form.report_type}
                            onChange={updateField}
                            required
                        >
                            <option value="LOST">
                                I Lost an Item
                            </option>

                            <option value="FOUND">
                                I Found an Item
                            </option>
                        </select>
                    </div>

                    <div className="report-form-field">
                        <label>Category *</label>

                        <select
                            name="category"
                            value={form.category}
                            onChange={updateField}
                            required
                        >
                            <option value="">
                                Select category
                            </option>

                            {categories.map((item) => (
                                <option
                                    key={item.id}
                                    value={item.id}
                                >
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="report-form-field full-width">
                        <label>Item Title *</label>

                        <input
                            name="title"
                            value={form.title}
                            onChange={updateField}
                            placeholder="e.g. Lost Black Wallet"
                            maxLength={200}
                            required
                        />
                    </div>

                    <div className="report-form-field full-width">
                        <label>Description *</label>

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={updateField}
                            placeholder="Describe the item and its identifying details..."
                            rows={5}
                            required
                        />
                    </div>

                    <div className="report-form-field">
                        <label>Date *</label>

                        <input
                            type="date"
                            name="item_date"
                            value={form.item_date}
                            onChange={updateField}
                            required
                        />
                    </div>

                </div>
            </div>

            {/* LOCATION DETAILS */}

            <div className="report-form-section location-form-section">

                <div className="location-section-heading">
                    <div>
                        <h3>
                            <MapPin size={19} />
                            Location Details
                        </h3>

                        <p className="report-form-help">
                            Select where the item was lost or found.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="current-location-btn"
                        onClick={handleCurrentLocation}
                        disabled={locating}
                    >
                        {locating ? (
                            <Loader2
                                size={17}
                                className="location-spin"
                            />
                        ) : (
                            <Navigation size={17} />
                        )}

                        {locating
                            ? "Detecting..."
                            : "Use Current Location"}
                    </button>
                </div>

                {/* LOCATION SEARCH */}

                <div
                    className="location-search-form"
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            event.preventDefault();
                            handleLocationSearch();
                        }
                    }}
                >
                    <div className="location-search-input">
                        <Search size={18} />

                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                            placeholder="Search area, street, city or place..."
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleLocationSearch}
                        disabled={searching || !searchQuery.trim()}
                    >
                        {searching ? (
                            <Loader2
                                size={17}
                                className="location-spin"
                            />
                        ) : (
                            "Search"
                        )}
                    </button>
                </div>

                {/* INTERACTIVE MAP */}

                <div className="location-map-wrapper">
                    <div
                        ref={mapContainerRef}
                        className="location-map"
                    />

                    <div className="map-instruction">
                        <Crosshair size={15} />

                        Click on the map or drag the marker
                        to select a location.
                    </div>
                </div>

                {/* LOCATION MESSAGES */}

                {locationMessage && (
                    <div className="location-status">
                        <MapPin size={16} />
                        <span>{locationMessage}</span>
                    </div>
                )}

                {locationError && (
                    <div className="location-error">
                        {locationError}
                    </div>
                )}

                {/* LOCATION FIELDS */}

                <div className="report-form-grid location-fields-grid">

                    <div className="report-form-field">
                        <label>Location / Area *</label>

                        <input
                            name="location"
                            value={form.location}
                            onChange={updateField}
                            placeholder="Area, street or landmark"
                            required
                        />
                    </div>

                    <div className="report-form-field">
                        <label>City *</label>

                        <input
                            name="city"
                            value={form.city}
                            onChange={updateField}
                            placeholder="City"
                            required
                        />
                    </div>

                    <div className="report-form-field">
                        <label>State *</label>

                        <input
                            name="state"
                            value={form.state}
                            onChange={updateField}
                            placeholder="State"
                            required
                        />
                    </div>

                    <div className="report-form-field">
                        <label>Latitude</label>

                        <input
                            type="number"
                            step="any"
                            name="latitude"
                            value={form.latitude}
                            onChange={updateField}
                            placeholder="Latitude"
                        />
                    </div>

                    <div className="report-form-field">
                        <label>Longitude</label>

                        <input
                            type="number"
                            step="any"
                            name="longitude"
                            value={form.longitude}
                            onChange={updateField}
                            placeholder="Longitude"
                        />
                    </div>

                </div>
            </div>

            {/* ITEM IMAGES */}

            <div className="report-form-section">
                <h3>Item Images</h3>

                <p className="report-form-help">
                    Add clear images to help identify the item.
                </p>

                <ReportImageUpload
                    files={files}
                    setFiles={setFiles}
                />
            </div>

            {/* SUBMIT */}

            <div className="report-form-actions">
                <button
                    type="submit"
                    className="btn report-submit-btn"
                    disabled={submitting}
                >
                    {submitting
                        ? "Submitting..."
                        : submitLabel}
                </button>
            </div>

        </form>
    );
};

export default ReportForm;
