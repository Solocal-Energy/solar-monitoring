import SunnyIcon from "@mui/icons-material/Sunny";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { Box } from "@mui/material";


const SunnyTimer = ({elapsed}: {elapsed: number | null}) => {

  // Fortschritt zwischen 0 und 1
  const progress = elapsed ?? 0;

  // Parabelförmige Bahn innerhalb des SVG-Koordinatensystems
  const x = 20 + 360 * progress;
  const y = 130 - 240 * progress * (1 - progress);

  return (
    <Box sx={{ width: "100%", maxWidth: 1000 }}>{/*finalscreen*/}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          aspectRatio: "400 / 100",/*finalscreen*/
        }}
      >
        {/* Bogenförmige Bewegungsbahn */}
        {<svg
          viewBox="0 0 400 160"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            overflow: "visible",
          }}
        >
          <path
            d="M 20 130 Q 200 10 380 130"
            fill="none"
            stroke="#ffb422"
            strokeWidth="0.5"
            strokeDasharray="5 5"
          />
        </svg>}

        {/* Sonne bewegt sich entlang der Kurve, bei Nacht nicht sichtbar */}
        {elapsed !== null && <SunnyIcon
          sx={{
            position: "absolute",
            left: `${(x / 400) * 100}%`,
            top: `${(y / 160) * 100}%`,
            transform: "translate(-50%, -50%)",
            fontSize: 32,
            color: "#ffb422",
          }}
        />}

        {/* Mond in der Mitte bei Nacht */}
        {elapsed === null && <DarkModeIcon
          sx={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            fontSize: 24,
            color: "#4254fb",
          }}
        />}
      </Box>

      {/* Timer-Anzeige */}
       <Box
        sx={{
          textAlign: "center",
          fontSize: 18,
          fontWeight: 600,
          fontVariantNumeric: "tabular-nums",
          mt: 1,
        }}
      >
        
      </Box>
    </Box>
  );
}

export default SunnyTimer;