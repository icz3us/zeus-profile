import { Desktop } from "@/components/desktop/Desktop";
import { BootScreen } from "@/components/desktop/BootScreen";
import "./desktop.css";
import "./boot.css";

export default function Home() {
  return <BootScreen><Desktop /></BootScreen>;
}
