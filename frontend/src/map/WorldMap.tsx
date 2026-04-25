import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

interface NuclearState {
  country: string;
  lat: number;
  lon: number;
  warheads_estimated: number;
  color_hex: string;
}

const WorldMap = ({ states }: { states: NuclearState[] }) => {
  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={[20, 0]} 
        zoom={2} 
        style={{ height: '100%', width: '100%', background: '#0B0F19' }}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        {states.map((state) => (
          <CircleMarker
            key={state.country}
            center={[state.lat, state.lon] as [number, number]}
            radius={Math.max(5, Math.log(state.warheads_estimated) * 2)}
            fillColor={state.color_hex}
            fillOpacity={0.6}
            color={state.color_hex}
            weight={1}
          >
            <Popup className="custom-popup">
              <div className="text-center">
                <strong className="block text-gray-800">{state.country}</strong>
                <span className="text-gray-600">Est. Warheads: {state.warheads_estimated}</span>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
};

export default WorldMap;
