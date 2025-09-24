import { Card as UICard } from '../@/components/ui/card';
import { cn } from '../@/lib/utils';

function Card({ children, className = '', variant = 'default' }) {
  const variantClasses = {
    default: 'max-w-96 w-full',
    compact: '',
    full: 'w-full',
  };

  return (
    <UICard
      className={cn(
        'bg-surface rounded-lg p-lg mb-lg items-center',
        variantClasses[variant],
        className
      )}
      style={{
        shadowColor: 'rgba(0,0,0,0.75)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.75,
        shadowRadius: 5,
        elevation: 5,
      }}
    >
      {children}
    </UICard>
  );
}

export default Card;
