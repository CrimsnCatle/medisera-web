import { Link } from 'react-router-dom';
import { MapPinOff } from 'lucide-react';
import { Empty } from '../components/ui';

export default function NotFound() {
  return (
    <div className="page">
      <Empty icon={MapPinOff} title="Tokio puslapio nėra">
        <p>Patikrinkite adresą arba grįžkite į klinikų sąrašą.</p>
        <Link to="/" className="btn btn--primary">Į pradžią</Link>
      </Empty>
    </div>
  );
}
