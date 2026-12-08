import { Dispatch, SetStateAction } from "react";
import { Button } from "@mui/material";
import style from "./index.module.css";
import solocalIcon from "../../../../assets/solocalIcon.png"

const Header = ({schoolname, menuOpen, setMenuOpen, testView, setTestView}:
  {
    schoolname: string | undefined
    menuOpen: boolean,
    setMenuOpen: Dispatch<SetStateAction<boolean>>
    testView: boolean,
    setTestView: Dispatch<SetStateAction<boolean>>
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
      <span>PV-Visualisierung {schoolname}</span>
      <Button
        className={style.toggle}
        size="small"
        variant={testView ? "contained" : "outlined"}
        onClick={() => setTestView(!testView)}
      >
        Test
      </Button>
    </div>
  )
}

export default Header;