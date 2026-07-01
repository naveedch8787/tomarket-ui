import { useEffect, useState } from "react";
import { GoogleMap, Marker } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "500px",
};

const center = {
  lat: 39.5,
  lng: -98.35,
};

const DEFAULT_ZOOM = 3;
const SELECTED_ZOOM = 5;

const loadGoogleMapsScript = (apiKey) => {
  return new Promise((resolve, reject) => {
    const existingScript = document.getElementById("google-maps-script");
    if (!existingScript) {
      const script = document.createElement("script");
      script.id = "google-maps-script";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Google Maps script"));
      document.head.appendChild(script);
    } else {
      existingScript.onload = () => resolve();
      existingScript.onerror = () => reject(new Error("Failed to load Google Maps script"));
      resolve();
    }
  });
};

const getBounds = (data) => {
  const bounds = new window.google.maps.LatLngBounds();
  data.forEach((b) => {
    if (b.lat && b.long) {
      bounds.extend({ lat: parseFloat(b.lat), lng: parseFloat(b.long) });
    }
  });
  return bounds;
};

const GoogleMaps = ({ data, handleBuyer, selectedBuyer }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [map, setMap] = useState(null);

  useEffect(() => {
    loadGoogleMapsScript(process.env.REACT_APP_GOOGLE_MAP_API_KEY)
      .then(() => {
        setIsLoaded(true);
      })
      .catch((error) => {
        console.error(error);
        setError(error.message);
      });
  }, []);

  useEffect(() => {
    if (map && data?.length > 0 && isLoaded) {
      if (!selectedBuyer) {
        const bounds = getBounds(data);
        map.fitBounds(bounds);
        return;
      }

      const selectedMarker = data.find((b) => b.id === selectedBuyer?.id);
      if (selectedMarker) {
        map.panTo({
          lat: parseFloat(selectedMarker.lat),
          lng: parseFloat(selectedMarker.long),
        });
        map.setZoom(SELECTED_ZOOM);
      }
    }
  }, [map, data, selectedBuyer, isLoaded]);

  if (error) return <div>Error loading Google Maps: {error}</div>;
  if (!isLoaded) return <div>Loading Google Maps...</div>;

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={DEFAULT_ZOOM}
      onLoad={(map) => setMap(map)}
    >
      {data?.map((buyer) => (
        <Marker
          key={buyer?.id}
          position={{
            lat: parseFloat(buyer?.lat),
            lng: parseFloat(buyer?.long),
          }}
          onClick={() => handleBuyer(buyer)}
          icon={{
            url: `http://maps.google.com/mapfiles/ms/icons/${buyer.color}-dot.png`,
          }}
        />
      ))}
    </GoogleMap>
  );
};

export default GoogleMaps;
