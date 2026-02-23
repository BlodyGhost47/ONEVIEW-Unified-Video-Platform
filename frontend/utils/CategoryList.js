import { 
    FaGlobe, FaMusic, FaGamepad, FaFilm, FaTv, FaNewspaper, FaFire, 
    FaGraduationCap, FaFlask, FaPlane, FaTshirt, FaUtensils, FaFutbol, 
    FaPaw, FaPalette, FaLaughBeam, FaCamera 
} from "react-icons/fa";

export const CATEGORIES = [
    { name: "All", icon: <FaGlobe /> },      // ID: 0 (Frontend Only)
    { name: "General", icon: <FaGlobe /> },  // ID: 1
    { name: "Gaming", icon: <FaGamepad /> }, // ID: 2
    { name: "Technology", icon: <FaFlask /> }, // ID: 3
    { name: "Music", icon: <FaMusic /> },    // ID: 4
    { name: "Education", icon: <FaGraduationCap /> }, // ID: 5
    { name: "Movies", icon: <FaFilm /> },
    { name: "TV Shows", icon: <FaTv /> },
    { name: "News", icon: <FaNewspaper /> },
    { name: "Trending", icon: <FaFire /> },
    { name: "Travel", icon: <FaPlane /> },
    { name: "Fashion", icon: <FaTshirt /> },
    { name: "Cooking", icon: <FaUtensils /> },
    { name: "Sports", icon: <FaFutbol /> },
    { name: "Pets", icon: <FaPaw /> },
    { name: "Art", icon: <FaPalette /> },
    { name: "Comedy", icon: <FaLaughBeam /> },
    { name: "Vlogs", icon: <FaCamera /> }
];