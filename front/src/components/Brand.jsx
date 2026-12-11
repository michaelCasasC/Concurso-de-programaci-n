import { Droplets } from "lucide-react";
import { Link } from "react-router-dom";
export default function Brand({ light = false }) {
  return (
    <Link className={`brand ${light ? "brand-light" : ""}`} to="/" aria-label="AquaFast SD, inicio">
      <span className="brand-mark">
        <Droplets size={21} />
      </span>
      <span>
        AquaFast <b>SD</b>
      </span>
    </Link>
  );
}
