import { Dispatch, SetStateAction } from "react";
import { Button } from "@mui/material";
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import style from "./index.module.css";
import solocalIcon from "../../../../assets/solocalIcon.png"

const Header = ({schoolname, menuOpen, setMenuOpen, testView, setTestView, presetNav, onDebugData}:
  {
    schoolname: string | undefined
    menuOpen: boolean,
    setMenuOpen: Dispatch<SetStateAction<boolean>>
    testView: boolean,
    setTestView: Dispatch<SetStateAction<boolean>>
    presetNav?: { current: number; onPrev: () => void; onNext: () => void }
    onDebugData?: () => void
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
      {presetNav && (
        <>
          <Button
            className={style.presetNav}
            size="small"
            variant="outlined"
            onClick={presetNav.onPrev}
            aria-label="previous test view"
          >
            <ChevronLeftIcon fontSize="small" />
          </Button>
          <Button
            className={style.presetNav}
            size="small"
            variant="outlined"
            onClick={presetNav.onNext}
            aria-label="next test view"
          >
            <ChevronRightIcon fontSize="small" />
          </Button>
        </>
      )}
      {onDebugData && (
        <Button
          className={style.debugBtn}
          size="small"
          variant="outlined"
          onClick={onDebugData}
        >
          Debug
        </Button>
      )}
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