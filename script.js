const STORAGE_KEY = "mapooHistory";
const MAPOO_VERSION = "0.6";

const urlInput = document.getElementById("url-input");
const nameInput = document.getElementById("name-input");
const saveLocationCheckbox = document.getElementById("save-location-checkbox");
const convertBtn = document.getElementById("convert-btn");
const converterCard = document.getElementById("converter-card");
const historyCard = document.getElementById("history-card");
const closeResultBtn = document.getElementById("close-result-btn");
const shareResultBtn = document.getElementById("share-result-btn");
const message = document.getElementById("message");
const apps = document.getElementById("apps");

const googleLink = document.getElementById("google-link");
const wazeLink = document.getElementById("waze-link");
const neshanLink = document.getElementById("neshan-link");
const baladLink = document.getElementById("balad-link");
const osmLink = document.getElementById("osm-link");
const osmandLink = document.getElementById("osmand-link");
const appleLink = document.getElementById("apple-link");
const yandexLink = document.getElementById("yandex-link");
const bingLink = document.getElementById("bing-link");


const historyList = document.getElementById("history-list");
const toggleHistoryBtn = document.getElementById("toggle-history-btn");
const clearHistoryBtn = document.getElementById("clear-history-btn");
const appVersion = document.getElementById("app-version");

const locationPreview = document.getElementById("location-preview");
const previewLocationName = document.getElementById("preview-location-name");
const previewExpandBtn = document.getElementById("preview-expand-btn");

let previewMap = null;
let previewMarker = null;
let currentShareLocation = null;

function setHistoryExpanded(expanded) {
    historyList.hidden = !expanded;
    toggleHistoryBtn.setAttribute("aria-expanded", String(expanded));
}

function buildShareUrl(lat, lng, name = "") {
    const url = new URL(window.location.href);

    url.search = "";
    url.searchParams.set("lat", String(lat));
    url.searchParams.set("lng", String(lng));

    const normalizedName = normalizeName(name);
    if (normalizedName) {
        url.searchParams.set("name", normalizedName);
    }

    if (!saveLocationCheckbox.checked) {
        url.searchParams.set("save", "false");
    }

    url.searchParams.set("auto", "true");

    return url.toString();
}

async function copyTextToClipboard(text) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();

    try {
        return document.execCommand("copy");
    } finally {
        document.body.removeChild(textarea);
    }
}

async function shareCurrentLocation() {
    if (!currentShareLocation) {
        return;
    }

    const { lat, lng, name } = currentShareLocation;
    const shareUrl = buildShareUrl(lat, lng, name);
    const title = name ? `مپو | ${name}` : "مپو | موقعیت مکانی";
    const text = name
        ? `موقعیت «${name}» در مپو:`
        : "موقعیت مکانی در مپو:";

    if (navigator.share) {
        try {
            await navigator.share({ title, text, url: shareUrl });
            return;
        } catch (error) {
            if (error?.name === "AbortError") {
                return;
            }
        }
    }

    try {
        const copied = await copyTextToClipboard(shareUrl);
        if (!copied) {
            throw new Error("Clipboard copy failed");
        }

        Swal.fire({
            text: "لینک اشتراک‌گذاری کپی شد.",
            icon: "success",
            confirmButtonText: "باشه",
            timer: 2000,
            timerProgressBar: true
        });
    } catch {
        Swal.fire({
            text: "امکان اشتراک‌گذاری یا کپی خودکار لینک وجود ندارد.",
            icon: "error",
            confirmButtonText: "باشه"
        });
    }
}

function toPersianDigits(value) {
    return String(value)
        .replace(/\d/g, digit => "۰۱۲۳۴۵۶۷۸۹"[digit])
        .replace(/\./g, "٫");
}

function formatCoordinates(lat, lng) {
    return {
        lat: toPersianDigits(lat),
        lng: toPersianDigits(lng)
    };
}

function renderAppVersion() {
    appVersion.textContent = ` · نسخه ${toPersianDigits(MAPOO_VERSION)}`;
}

function resetOutputLinks() {
    currentShareLocation = null;

    apps.classList.remove("visible");

    locationPreview.hidden = true;
    locationPreview.classList.remove("is-expanded");

    previewExpandBtn.setAttribute("aria-expanded", "false");
    previewExpandBtn.setAttribute("aria-label", "نمایش نقشه در اندازه بزرگ‌تر");
    previewExpandBtn.innerHTML = '<i class="fa-solid fa-expand" aria-hidden="true"></i>';

    const links = [googleLink, wazeLink, neshanLink, baladLink, osmLink, osmandLink, appleLink, yandexLink, bingLink];

    links.forEach(link => {
        link.href = "#";
        link.classList.remove("active");
    });
}

function showMessage(text, type = "error") {
    message.textContent = text;
    message.className = `message ${type}`;
}

function clearMessage() {
    message.textContent = "";
    message.className = "message";
}

function showResult() {
    converterCard.classList.add("showing-result");
    historyCard.hidden = true;
}

function closeResult() {
    converterCard.classList.remove("showing-result");
    historyCard.hidden = false;
    clearMessage();
    resetOutputLinks();
    resetPageUrl();
    urlInput.focus();
}

function normalizeName(value) {
    return String(value ?? "").trim().slice(0, 100);
}

function normalizeInput(value) {
    let input = value.trim();

    for (let i = 0; i < 3; i++) {
        try {
            const decoded = decodeURIComponent(input);

            if (decoded === input) {
                break;
            }

            input = decoded;
        } catch {
            break;
        }
    }

    return input;
}


function getHostname(value) {
    try {
        const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`);
        return url.hostname.toLowerCase();
    } catch {
        return "";
    }
}

function isMapProvider(hostname, domain) {
    return hostname === domain || hostname.endsWith(`.${domain}`);
}

function getMapProvider(hostname) {
    if (
        isMapProvider(hostname, "yandex.com") ||
        hostname.split(".").some((part, index, parts) =>
            part === "yandex" && index < parts.length - 1
        )
    ) {
        return "yandex";
    }

    if (
        isMapProvider(hostname, "apple.com") ||
        hostname === "maps.apple" ||
        hostname.endsWith(".maps.apple")
    ) {
        return "apple";
    }

    if (isMapProvider(hostname, "osmand.net")) {
        return "osmand";
    }

    if (
        isMapProvider(hostname, "openstreetmap.org") ||
        isMapProvider(hostname, "osm.org")
    ) {
        return "osm";
    }

    if (
        isMapProvider(hostname, "neshan.org") ||
        isMapProvider(hostname, "nshn.ir")
    ) {
        return "neshan";
    }

    if (
        isMapProvider(hostname, "goo.gl") ||
        isMapProvider(hostname, "google.com") ||
        /^google\.[a-z]{2,3}(\.[a-z]{2,3})?$/.test(hostname) ||
        hostname.split(".").some((part, index, parts) =>
            part === "google" && index < parts.length - 1
        )
    ) {
        return "google";
    }

    if (isMapProvider(hostname, "waze.com")) {
        return "waze";
    }

    if (isMapProvider(hostname, "balad.ir")) {
        return "balad";
    }

    if (isMapProvider(hostname, "bing.com")) {
        return "bing";
    }

    return null;
}

function createCoordinates(lat, lng) {
    lat = Number(lat);
    lng = Number(lng);

    return isValidCoordinates(lat, lng) ? { lat, lng } : null;
}

function extractBingCoordinates(value) {
    try {
        const url = new URL(value);
        const center = url.searchParams.get("cp");

        if (center) {
            const match = center.match(/^(-?\d+(?:\.\d+)?)~(-?\d+(?:\.\d+)?)$/);

            if (match) {
                return createCoordinates(match[1], match[2]);
            }
        }

        const point = url.searchParams.get("sp");
        const match = point?.match(/point\.(-?\d+(?:\.\d+)?)_(-?\d+(?:\.\d+)?)/i);

        return match ? createCoordinates(match[1], match[2]) : null;
    } catch {
        return null;
    }
}

function extractYandexCoordinates(value) {
    const match = value.match(/[?&]ll=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i);

    if (!match) {
        return null;
    }

    return createCoordinates(match[2], match[1]);
}

function extractAppleCoordinates(value) {
    const match = value.match(/(?:[?&](?:coordinate|ll|q|center)=|@)(-?\d+(?:\.\d+)?)(?:,|%2C|%2c)\s*(-?\d+(?:\.\d+)?)/);
    return match ? createCoordinates(match[1], match[2]) : null;
}

function extractOSMCoordinates(value) {
    const lat = value.match(/[?&]mlat=(-?\d+(?:\.\d+)?)(?:&|#|$)/);
    const lng = value.match(/[?&]mlon=(-?\d+(?:\.\d+)?)(?:&|#|$)/);
    return lat && lng ? createCoordinates(lat[1], lng[1]) : null;
}

function extractOsmAndCoordinates(value) {
    try {
        const url = new URL(value);
        const pin = url.searchParams.get("pin");

        if (pin) {
            const match = pin.match(/^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/);

            if (match) {
                return createCoordinates(match[1], match[2]);
            }
        }

        const match = url.hash.match(/^#\d+(?:\.\d+)?\/(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)/);

        return match ? createCoordinates(match[1], match[2]) : null;
    } catch {
        return null;
    }
}

function extractNeshanCoordinates(value) {
    const pathMatch = value.match(/\/maps\/share\/(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)(?:[/?#]|$)/i);

    if (pathMatch) {
        return createCoordinates(pathMatch[1], pathMatch[2]);
    }

    const hashMatch = value.match(/#c(-?\d+(?:\.\d+)?)-(-?\d+(?:\.\d+)?)(?:-\d+(?:\.\d+)?z)?(?:-\d+p)?/i);

    return hashMatch ? createCoordinates(hashMatch[1], hashMatch[2]) : null;
}

function extractBaladCoordinates(value) {
    const lat = value.match(/[?&]latitude=(-?\d+(?:\.\d+)?)(?![\d.])/i);
    const lng = value.match(/[?&]longitude=(-?\d+(?:\.\d+)?)(?![\d.])/i);
    return lat && lng ? createCoordinates(lat[1], lng[1]) : null;
}

function extractGoogleCoordinates(value) {
    const match = value.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/i) ||
        value.match(/(?:[?&](?:q|query)=)(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/i);

    return match ? createCoordinates(match[1], match[2]) : null;
}

function extractWazeCoordinates(value) {
    try {
        const url = new URL(value);
        const destination = url.searchParams.get("to");
        const destinationMatch = destination ? destination.match(/^ll\.(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/i) : null;

        if (destinationMatch) {
            return createCoordinates(destinationMatch[1], destinationMatch[2]);
        }

        const legacyLocation = url.searchParams.get("ll");
        const legacyMatch = legacyLocation ? legacyLocation.match(/^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/) : null;

        return legacyMatch ? createCoordinates(legacyMatch[1], legacyMatch[2]) : null;
    } catch {
        return null;
    }
}

function extractGenericCoordinates(value) {
    const latLng = value.match(/(?:[?&]|^)(?:lat(?:itude)?|y)=(-?\d+(?:\.\d+)?)[^#]*?(?:[?&]|&)(?:lng|lon|longitude|x)=(-?\d+(?:\.\d+)?)/i);

    if (latLng) {
        return createCoordinates(latLng[1], latLng[2]);
    }

    const lngLat = value.match(/(?:[?&]|^)(?:lng|lon|longitude|x)=(-?\d+(?:\.\d+)?)[^#]*?(?:[?&]|&)(?:lat(?:itude)?|y)=(-?\d+(?:\.\d+)?)/i);

    if (lngLat) {
        return createCoordinates(lngLat[2], lngLat[1]);
    }

    const slashAt = value.match(/\/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/i);

    if (slashAt) {
        return createCoordinates(slashAt[1], slashAt[2]);
    }

    const rawCoordinates = value.match(/^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/);

    return rawCoordinates ? createCoordinates(rawCoordinates[1], rawCoordinates[2]) : null;
}

function extractCoordinates(input) {
    const value = normalizeInput(input);
    const hostname = getHostname(value);
    const provider = getMapProvider(hostname);

    const extractors = {
        bing: extractBingCoordinates,
        yandex: extractYandexCoordinates,
        apple: extractAppleCoordinates,
        osm: extractOSMCoordinates,
        osmand: extractOsmAndCoordinates,
        neshan: extractNeshanCoordinates,
        balad: extractBaladCoordinates,
        google: extractGoogleCoordinates,
        waze: extractWazeCoordinates
    };

    const coordinates = extractors[provider]?.(value);

    return coordinates || extractGenericCoordinates(value);
}

function isValidCoordinates(lat, lng) {
    return (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
    );
}

function syncSaveParam(url) {
    if (saveLocationCheckbox.checked) {
        url.searchParams.delete("save");
    } else {
        url.searchParams.set("save", "false");
    }
}

function updatePageUrl(lat, lng, name = "") {
    const url = new URL(window.location.href);

    url.searchParams.set("lat", String(lat));
    url.searchParams.set("lng", String(lng));

    const normalizedName = normalizeName(name);

    if (normalizedName) {
        url.searchParams.set("name", normalizedName);
    } else {
        url.searchParams.delete("name");
    }

    syncSaveParam(url);

    window.history.replaceState(window.history.state, "", url);
}

function resetPageUrl() {
    const url = new URL(window.location.href);

    url.searchParams.delete("lat");
    url.searchParams.delete("lng");
    url.searchParams.delete("name");
    url.searchParams.delete("auto");

    window.history.replaceState(window.history.state, "", url);
}

function loadLocationFromUrl() {
    const params = new URLSearchParams(window.location.search);

    const saveLocation = params.get("save");

    saveLocationCheckbox.checked = !["false", "0"].includes(saveLocation?.toLowerCase());

    if (!params.has("lat") || !params.has("lng")) {
        return;
    }

    const latValue = params.get("lat");
    const lngValue = params.get("lng");

    if (
        latValue === null ||
        lngValue === null ||
        latValue.trim() === "" ||
        lngValue.trim() === ""
    ) {
        showMessage("پارامترهای مختصات در لینک معتبر نیستند.");
        return;
    }

    const lat = Number(latValue);
    const lng = Number(lngValue);
    const name = normalizeName(params.get("name"));

    if (!isValidCoordinates(lat, lng)) {
        showMessage("مختصات واردشده در لینک معتبر نیست.");
        return;
    }

    urlInput.value = `${lat}, ${lng}`;
    nameInput.value = name;

    const autoConvert = ["true", "1"].includes(params.get("auto")?.toLowerCase());

    if (autoConvert) {
        convertLink();
    }
}

function createMapLinks(lat, lng) {
    return {
        google: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,

        waze: `https://www.waze.com/ul?ll=${lat},${lng}&navigate=yes`,

        neshan: `https://neshan.org/maps/share/${lat},${lng}`,

        balad: `https://balad.ir/location?latitude=${lat}&longitude=${lng}&zoom=16.5`,

        osm: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`,

        osmand: `https://osmand.net/map/?pin=${lat},${lng}#16/${lat}/${lng}`,

        apple: `https://maps.apple.com/?q=${lat},${lng}&ll=${lat},${lng}`,

        yandex: `https://yandex.com/maps/?ll=${lng},${lat}&z=16&pt=${lng},${lat}`,

        bing: `https://www.bing.com/maps/default.aspx?cp=${lat}~${lng}&sp=point.${lat}_${lng}&lvl=16&style=r`,

    };
}

function setOutputLinks(links) {
    const entries = [
        [googleLink, links.google],
        [wazeLink, links.waze],
        [neshanLink, links.neshan],
        [baladLink, links.balad],
        [osmLink, links.osm],
        [osmandLink, links.osmand],
        [appleLink, links.apple],
        [yandexLink, links.yandex],
        [bingLink, links.bing]
    ];

    entries.forEach(([link, href]) => {
        if (href) {
            link.href = href;
            link.classList.add("active");
        }
        else {
            link.href = "#";
            link.classList.remove("active");
        }
    });

    apps.classList.add("visible");
}

function getHistory() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function normalizeCoordinate(value) {
    return Number(Number(value).toFixed(6));
}

function saveHistory(lat, lng, name = "") {
    let history = getHistory();

    const normalizedLat = normalizeCoordinate(lat);
    const normalizedLng = normalizeCoordinate(lng);
    const normalizedName = normalizeName(name);

    history = history.filter(item => {
        return !(
            Number(item.lat) === normalizedLat &&
            Number(item.lng) === normalizedLng
        );
    });

    history.unshift({
        lat: normalizedLat,
        lng: normalizedLng,
        name: normalizedName,
        createdAt: Date.now()
    });

    history = history.slice(0, 30);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));

    renderHistory();
}


function deleteHistoryItem(index) {
    const history = getHistory();

    if (!history[index]) {
        return;
    }

    Swal.fire({
        text: "آیا از حذف این مورد از تاریخچه اطمینان دارید؟",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "حذف",
        cancelButtonText: "انصراف",
        reverseButtons: true
    }).then(result => {
        if (!result.isConfirmed) {
            return;
        }

        history.splice(index, 1);

        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));

        renderHistory();
    });
}


function clearHistory() {
    const history = getHistory();

    if (!history.length) {
        return;
    }

    Swal.fire({
        text: "آیا از حذف تمام موارد تاریخچه اطمینان دارید؟",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "حذف همه",
        cancelButtonText: "انصراف",
        reverseButtons: true
    }).then(result => {
        if (!result.isConfirmed) {
            return;
        }

        localStorage.removeItem(STORAGE_KEY);
        renderHistory();
    });
}


function formatDate(timestamp) {
    try {
        return new Intl.DateTimeFormat("fa-IR", {
            dateStyle: "short",
            timeStyle: "short"
        }).format(new Date(timestamp));
    } catch {
        return new Date(timestamp).toLocaleString("fa-IR");
    }
}

function renderHistory() {
    const history = getHistory();

    clearHistoryBtn.disabled = history.length === 0;
    
    historyList.innerHTML = "";

    if (!history.length) {
    historyList.innerHTML = `
        <div class="empty-history">
        هنوز موردی ذخیره نشده است.
        </div>
    `;

    return;
    }

    history.forEach((item, index) => {
        const formatted = formatCoordinates(item.lat, item.lng);
        const row = document.createElement("div");
        row.className = "history-item";

        const info = document.createElement("div");
        info.className = "history-info";


        const coordinates = document.createElement("div");
        coordinates.className = "history-coordinates";

        const latitude = document.createElement("div");
        latitude.className = "coordinate-line";
        latitude.textContent = `عرض جغرافیایی: ${formatted.lat}`;

        const longitude = document.createElement("div");
        longitude.className = "coordinate-line";
        longitude.textContent = `طول جغرافیایی: ${formatted.lng}`;

        coordinates.appendChild(latitude);
        coordinates.appendChild(longitude);


        const name = document.createElement("div");
        if (item.name) {
            name.className = "history-name";
            name.textContent = item.name;
            info.appendChild(name);
        }

        const date = document.createElement("div");
        date.className = "history-date";
        date.textContent = formatDate(item.createdAt);

        info.appendChild(coordinates);
        info.appendChild(date);

        const actions = document.createElement("div");
        actions.className = "history-actions";

        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.className = "history-open";
        openButton.innerHTML = '<i class="fa-solid fa-map-location-dot" aria-hidden="true"></i> بارگذاری';


        openButton.addEventListener("click", () => {
            const lat = Number(item.lat);
            const lng = Number(item.lng);

            if (!isValidCoordinates(lat, lng)) {
                showMessage("مختصات ذخیره‌شده معتبر نیست.");
                return;
            }

            urlInput.value = `${lat}, ${lng}`;
            nameInput.value = item.name || "";
            closeResult();
            clearMessage();
            resetOutputLinks();
            resetPageUrl();

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "history-delete";
        deleteButton.innerHTML = '<i class="fa-regular fa-trash-can" aria-hidden="true"></i> حذف';

        deleteButton.addEventListener("click", () => {
            deleteHistoryItem(index);
        });

        actions.appendChild(openButton);
        actions.appendChild(deleteButton);

        row.appendChild(info);
        row.appendChild(actions);

        historyList.appendChild(row);
    });
}

function initializePreviewMap(lat, lng) {
    if (!previewMap) {
        previewMap = L.map("preview-map", {
            zoomControl: false,
            scrollWheelZoom: false
        });

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright" ' +
                'target="_blank" rel="noopener noreferrer">' +
                "OpenStreetMap contributors</a>"
        }).addTo(previewMap);

        L.control.zoom({ position: "topright" }).addTo(previewMap);

        previewMarker = L.marker([lat, lng]).addTo(previewMap);
    } else {
        previewMarker.setLatLng([lat, lng]);
    }

    previewMap.setView([lat, lng], 16);
}

function renderLocationPreview(lat, lng, name = "") {

    previewLocationName.textContent = name.trim() || "موقعیت شناسایی‌شده";

    locationPreview.hidden = false;
    setPreviewExpanded(false);
    initializePreviewMap(lat, lng);

    requestAnimationFrame(() => {
        previewMap.invalidateSize({ pan: false });
    });
}

function setPreviewExpanded(expanded) {
    locationPreview.classList.toggle("is-expanded", expanded);

    previewExpandBtn.setAttribute("aria-expanded", String(expanded));
    previewExpandBtn.setAttribute("aria-label", expanded ? "بازگشت به اندازه عادی نقشه" : "نمایش نقشه در اندازه بزرگ‌تر");

    previewExpandBtn.innerHTML = expanded ? '<i class="fa-solid fa-compress" aria-hidden="true"></i>' : '<i class="fa-solid fa-expand" aria-hidden="true"></i>';

    if (previewMap) {
        requestAnimationFrame(() => {
            previewMap.invalidateSize({ pan: false });
        });
    }
}

previewExpandBtn.addEventListener("click", () => {
    setPreviewExpanded(previewExpandBtn.getAttribute("aria-expanded") !== "true");
});

function convertLink() {
    clearMessage();
    resetOutputLinks();

    const input = urlInput.value.trim();
    const name = normalizeName(nameInput.value);

    if (!input) {
        showMessage("لطفاً لینک نقشه یا مختصات جغرافیایی را وارد کنید.");
        return;
    }

    const coordinates = extractCoordinates(input);

    if (!coordinates) {
        showMessage("امکان استخراج مختصات از این لینک وجود ندارد. لطفاً لینک کامل نقشه یا مختصات جغرافیایی را وارد کنید.");
        return;
    }

    const { lat, lng } = coordinates;

    if (!isValidCoordinates(lat, lng)) {
        showMessage("مختصات واردشده معتبر نیست.");
        return;
    }

    const links = createMapLinks(lat, lng);

    currentShareLocation = { lat, lng, name };

    setOutputLinks(links);
    renderLocationPreview(lat, lng, name);
    if (saveLocationCheckbox.checked) {
        saveHistory(lat, lng, name);
    }
    updatePageUrl(lat, lng, name);

    const locationLabel = name ? `«${name}»` : "مکان موردنظر";
    const formatted = formatCoordinates(lat, lng);
    showMessage(`${locationLabel} با موفقیت شناسایی شد. عرض جغرافیایی: ${formatted.lat}، طول جغرافیایی: ${formatted.lng}`, "success");
    showResult();

}

convertBtn.addEventListener("click", convertLink);

[urlInput, nameInput].forEach(input => {
    input.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            convertLink();
        }
    });
});

toggleHistoryBtn.addEventListener("click", () => {
    setHistoryExpanded(toggleHistoryBtn.getAttribute("aria-expanded") !== "true");
});
clearHistoryBtn.addEventListener("click", clearHistory);
closeResultBtn.addEventListener("click", closeResult);
shareResultBtn.addEventListener("click", shareCurrentLocation);
renderAppVersion();
resetOutputLinks();
renderHistory();
loadLocationFromUrl();
saveLocationCheckbox.addEventListener("change", () => {
    const url = new URL(window.location.href);

    syncSaveParam(url);

    window.history.replaceState(window.history.state, "", url);
});
