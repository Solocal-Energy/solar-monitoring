import style from "./index.module.css";
import solocalIcon from "../../../../assets/solocalIcon.png"
import HomeIcon from '@mui/icons-material/Home';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ArticleIcon from '@mui/icons-material/Article';
import { Dispatch, SetStateAction } from "react";
import { Button } from "@mui/material";
import { SettingsAccessibility } from "@mui/icons-material";
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';


const Menu = ({menuOpen, setMenuOpen, displayBars, setDisplayBars, testView, setTestView, presetNav, onDebugData, isAdvancedDepiction, setIsAdvancedDepiction} : {
  menuOpen: boolean;
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
  displayBars: boolean;
  setDisplayBars: Dispatch<SetStateAction<boolean>>;
  testView: boolean;
  setTestView: Dispatch<SetStateAction<boolean>>;
  presetNav?: { current: number; onPrev: () => void; onNext: () => void };
  onDebugData?: () => void;
  isAdvancedDepiction: boolean;
  setIsAdvancedDepiction: Dispatch<SetStateAction<boolean>>;
}
) => {

  return (
    <div className={menuOpen ? style.container : style.hidden}>
      <div className={style.icon} onClick={() => setMenuOpen(!menuOpen)}>
        <img src={solocalIcon} alt="Icon" />
      </div>
      <div className={style.verticalContainer}>
        <button className={style.active}>
        <HomeIcon />
        </button>
        <button className={style.inactive}>
          <DashboardIcon />
        </button>
        <button className={style.debugBtn} onClick={() => setIsAdvancedDepiction(!isAdvancedDepiction)}>
          {isAdvancedDepiction ? "Kita" : "Schule"}
        </button>

        {presetNav && (
        <>
          <button
            className={style.presetNav}
            onClick={presetNav.onPrev}
          >
            <ChevronLeftIcon fontSize="small" className={style.presetNavSvg}/>
          </button>
          <button
            className={style.presetNav}
            onClick={presetNav.onNext}
          >
            <ChevronRightIcon fontSize="small" />
          </button>
        </>
      )}
      {onDebugData && (
        <button
          className={style.debugBtn}
          onClick={onDebugData}
        >
          Debug
        </button>
      )}    
      <button
        className={style.toggle}
        onClick={() => setTestView(!testView)}
      >
        Test
      </button>    
      </div>
    </div>
  )
}

export default Menu;