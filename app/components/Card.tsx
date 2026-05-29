import Link from 'next/link';
import styles from "../page.module.css"; // optional if using module css for card styles

import { Pokemon, getTypeIcon, getTypeSpanish } from '../utils/pokemon';

export default function Card({ pokemon }: { pokemon: Pokemon }) {
  const primaryType = pokemon.types[0] || 'normal';
  const borderClass = styles[`cardBorder_${primaryType}`] || styles.cardBorder_normal;
  const badgeClass = styles[`typeBadge_${primaryType}`] || styles.typeBadge_normal;

  const displayName = pokemon.name.toUpperCase();
  return (
    <Link
      href={`/pokemon/${pokemon.name}`}
      className={`${styles.card} ${borderClass}`}
      style={{ textDecoration: 'none', color: 'inherit' }}
    >
      <div className={styles.cardHeader}>
        <div className={styles.levelBadge}>
          <span>ID</span>
          <strong>{pokemon.id}</strong>
        </div>
        <div className={`${styles.typeIcon} ${badgeClass}`}>{getTypeIcon(primaryType)}</div>
      </div>
      <div className={styles.cardImageWrapper}>
        {pokemon.image ? (
          <img src={pokemon.image} alt={pokemon.name} className={styles.cardImage} />
        ) : (
          <div style={{ color: '#ccc' }}>No Image</div>
        )}
      </div>
      <div className={styles.cardFooter}>
        {displayName} <span>| {pokemon.types.map(t => getTypeSpanish(t)).join('/')}</span>
      </div>
    </Link>
  );
}
