import { useEffect, useState } from "react";
import { Shell, brand } from "./components/Shell";
import { useData } from "./store";
import { Applications } from "./views/Applications";
import { CvView } from "./views/Cv";
import { Home } from "./views/Home";
import { Interview } from "./views/Interview";
import { Letter } from "./views/Letter";
import { Offer } from "./views/Offer";
import { Profile } from "./views/Profile";
import { Settings } from "./views/Settings";

const routes: Record<string, () => React.JSX.Element> = {
  "": Home, profile: Profile, cv: CvView, letter: Letter, applications: Applications, interview: Interview, offer: Offer, settings: Settings,
};

const parse = () => {
  const path = location.hash.replace(/^#\/?/, "");
  return Object.hasOwn(routes, path) ? path : "";
};

export function App() {
  const [route, setRoute] = useState(parse);
  const lang = useData().settings.lang;
  useEffect(() => {
    const onHash = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
      document.getElementById("main")?.focus({ preventScroll: true });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    document.documentElement.lang = `${lang}-CH`;
    document.title = brand;
  }, [lang]);
  const View = routes[route]!;
  return <Shell route={route}><View /></Shell>;
}
