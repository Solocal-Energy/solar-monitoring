import clouds from "../../../../assets/overcast.png";
import style from "./index.module.css";

const ErrorScreen = ({count}: {count: number}) => {

  return (
    <div className={style.page}>
      <div className={style.clouds}>
        <img src={clouds} alt="clouds" />
      </div>
      <div className={style.message}>
        Hoppala, da scheint etwas schief gegangen zu sein. Betrachte aber gerne diese Wolken bis der Fehler behoben ist und die Sonne wieder scheint. Wiederherstellungsversuch: {count + 1}
      </div>
    </div>
  )
}

export default ErrorScreen;