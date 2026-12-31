import { Button } from '../components/button';
import '../styles/fonts.css';
import '../styles/tokens.css';
import './reserva.css';

export interface ReservaProps {
  /** Dirección de la página con la ficha del coche. */
  fichaHref: string;
  /** Qué pasa al pulsar «Reservar coche». */
  onReservar: () => void;
}

/** Bloque para reservar un coche desde el móvil. Ver la ficha es un enlace porque lleva a otra página. */
export function Reserva({ fichaHref, onReservar }: ReservaProps) {
  return (
    <section className="reserva" aria-labelledby="reserva-titulo">
      <div className="reserva__texto">
        <h2 id="reserva-titulo">Reserva este coche</h2>
        <p>Lo apartamos para ti mientras te decides.</p>
      </div>
      <div className="reserva__acciones">
        <Button onClick={onReservar}>Reservar coche</Button>
        <a href={fichaHref}>Ver ficha del coche</a>
      </div>
    </section>
  );
}
