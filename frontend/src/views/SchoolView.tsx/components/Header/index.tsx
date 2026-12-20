import { Dispatch, SetStateAction } from "react";
import { Button } from "@mui/material";
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import style from "./index.module.css";
import solocalIcon from "../../../../assets/solocalIcon.png"

const Header = ({schoolname, menuOpen, setMenuOpen, testView}:
  {
    schoolname: string | undefined;
    menuOpen: boolean;
    setMenuOpen: Dispatch<SetStateAction<boolean>>;
    testView: boolean;
  }) => {

  return (
    <div className={style.container}>
      {!menuOpen &&
        (
          <div className={style.icon} onClick={() => setMenuOpen(!menuOpen)}>
            <img src={solocalIcon} alt="Icon" />
          </div>
        )
      }
      <span>PV-Visualisierung</span>
      <span className={testView ? style.debug : ""}>{schoolname}</span>
    </div>
  )
}

export default Header;